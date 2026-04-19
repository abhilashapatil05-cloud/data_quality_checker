# ✨ SmartAudit AI

![SmartAudit AI Banner](https://img.shields.io/badge/Status-Active-success) ![License](https://img.shields.io/badge/License-MIT-blue) ![Python/FastAPI](https://img.shields.io/badge/Stack-Python_%7C_FastAPI_%7C_Vanilla_JS-yellow)

SmartAudit AI is a lightning-fast, highly aesthetic web tool that automatically performs data quality audits and generates remediation SQL scripts. 

Simply paste a sample of your CSV data, and the Python backend parses it via Pandas, calculates metadata summaries (null counts, data types), and orchestrates Google Gemini AI to identify anomalies, formulate warnings, and output the exact SQL code to fix your data.

## 🚀 Features

- **Pandas Pre-Parsing**: Leverages Python's powerful Pandas library robustly on the backend to evaluate the schema automatically before prompting the AI, greatly increasing auditing accuracy.
- **Automated SQL Generation**: Generates fix scripts (`UPDATE`, `COALESCE`, `CAST`, etc.) targeted to your specific SQL dialect (PostgreSQL, Snowflake, BigQuery, MySQL).
- **Beautiful Frontend UI**: Fast, glassmorphism-themed aesthetic built entirely in Vanilla JS/CSS for zero frontend compiling overhead.

## 🛠️ Technology Stack

- **Backend**: Python 3, FastAPI, Pandas, Google Generative AI SDK
- **Frontend**: HTML5, Vanilla JS, CSS3 Variables

## 🏃 Getting Started

### Prerequisites
- Python 3.8+ installed on your system.

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/smart-audit-ai.git
   cd smart-audit-ai
   ```
2. **Install Python Dependencies:**
   ```bash
   pip install -r requirements.txt
   ```
3. **Start the FastAPI Server:**
   ```bash
   uvicorn main:app --reload
   ```
4. **Open the App:**
   Open your browser and navigate to `http://127.0.0.1:8000`

### Getting your Gemini API Key

To power the AI data auditing, you'll need a Google Gemini API Key:
1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Generate a free API key.
3. Paste the key into the UI when you open the app. The frontend securely transmits this to your local Python server per-request.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! 

1. Fork the Project.
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`).
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`).
4. Push to the Branch (`git push origin feature/AmazingFeature`).
5. Open a Pull Request.

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.
