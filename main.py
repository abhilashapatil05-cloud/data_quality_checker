from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import pandas as pd
import numpy as np
import io
import json

app = FastAPI(title="SmartAudit - Python Backend")

@app.post("/api/audit")
async def perform_audit(
    dialect: str = Form(...),
    pasted_data: str = Form(None),
    file: UploadFile = File(None)
):
    try:
        try:
            df = None
            if file and file.filename:
                contents = await file.read()
                if file.filename.endswith((".xlsx", ".xls")):
                    df = pd.read_excel(io.BytesIO(contents))
                else: 
                    df = pd.read_csv(io.BytesIO(contents))
            elif pasted_data:
                df = pd.read_csv(io.StringIO(pasted_data))
            else:
                raise ValueError("No data provided.")
                
            if df is None or df.empty:
                raise ValueError("Parsed data is empty.")
                
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Invalid data format provided: {str(e)}")

        issues = []
        sql_statements = []
        table_name = "target_table"

        # 1. Check for Missing Values
        for col in df.columns:
            null_count = int(df[col].isnull().sum())
            if null_count > 0:
                pct = (null_count / len(df)) * 100
                severity = "critical" if pct > 20 else "warning"
                issues.append({
                    "column": col,
                    "severity": severity,
                    "title": "Missing Values Detected",
                    "description": f"{null_count} rows ({pct:.1f}%) have missing values in '{col}'."
                })
                # Auto-generate remediation SQL
                if dialect.lower() == "postgresql":
                    sql_statements.append(f"-- Fill missing '{col}'\nUPDATE {table_name} SET {col} = DEFAULT WHERE {col} IS NULL;")
                else:
                    sql_statements.append(f"-- Fill missing '{col}'\nUPDATE {table_name} SET {col} = NULL WHERE {col} IS NULL; /* Add sensible default */")

        # 2. Check for Duplicate Rows
        dup_count = int(df.duplicated().sum())
        if dup_count > 0:
            issues.append({
                "column": "Dataset Level",
                "severity": "critical",
                "title": "Duplicate Rows Found",
                "description": f"Found {dup_count} exactly duplicated rows in the sample."
            })
            sql_statements.append(f"-- Example cleanup for exact duplicates\nCREATE OR REPLACE TABLE {table_name}_dedup AS SELECT DISTINCT * FROM {table_name};")

        # 3. Check for Statistical Outliers in Numeric Data
        numeric_cols = df.select_dtypes(include=[np.number]).columns
        for col in numeric_cols:
            if len(df[col].dropna()) > 2:
                mean = df[col].mean()
                std = df[col].std()
                if std > 0:
                    outliers = df[(df[col] < mean - 3*std) | (df[col] > mean + 3*std)]
                    outlier_count = len(outliers)
                    if outlier_count > 0:
                        issues.append({
                            "column": col,
                            "severity": "warning",
                            "title": "Statistical Outliers",
                            "description": f"Detected {outlier_count} unusually high/low values in '{col}' based on Z-Score variance."
                        })

        if not sql_statements:
            sql_script = "-- Data looks structurally sound. No automated SQL fixes needed."
        else:
            sql_script = "\n\n".join(sql_statements)

        return {"issues": issues, "sql_script": sql_script}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Safely serve our frontend React/Vanilla files
app.mount("/static", StaticFiles(directory="static"), name="static")

@app.get("/")
async def root():
    return FileResponse("static/index.html")
