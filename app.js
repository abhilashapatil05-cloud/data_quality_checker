document.addEventListener('DOMContentLoaded', () => {
  const runBtn = document.getElementById('run-audit-btn');
  const apiKeyInput = document.getElementById('api-key');
  const dataInput = document.getElementById('data-input');
  const dialectSelect = document.getElementById('sql-dialect');
  
  const placeholderState = document.getElementById('placeholder');
  const loaderState = document.getElementById('loader');
  const resultsState = document.getElementById('results');
  
  const auditCards = document.getElementById('audit-cards');
  const dialectLabel = document.getElementById('dialect-label');
  const sqlOutput = document.getElementById('sql-output');
  const copyBtn = document.getElementById('copy-sql-btn');
  
  const fileUpload = document.getElementById('file-upload');
  const uploadBtn = document.getElementById('upload-btn');
  const fileNameDisplay = document.getElementById('file-name');

  if (uploadBtn && fileUpload) {
    uploadBtn.addEventListener('click', () => {
      fileUpload.click();
    });

    fileUpload.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      fileNameDisplay.textContent = file.name;
      
      if (file.name.endsWith('.csv') || file.name.endsWith('.txt')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          dataInput.value = event.target.result;
          dataInput.disabled = false;
        };
        reader.readAsText(file);
      } else {
        dataInput.value = `[File Attached: ${file.name}]`;
        dataInput.disabled = true;
      }
    });
  }

  runBtn.addEventListener('click', async () => {
    const data = dataInput.value.trim();
    const dialect = dialectSelect.value;
    const file = fileUpload.files ? fileUpload.files[0] : null;
    
    if (!data && !file) {
      alert("Please paste your data or attach a file.");
      return;
    }

    // UI state transition
    placeholderState.style.display = 'none';
    resultsState.style.display = 'none';
    loaderState.style.display = 'block';
    runBtn.disabled = true;

    try {
      const result = await analyzeData(data, dialect, file);
      renderResults(result, dialect);
    } catch (err) {
      alert("Error: " + err.message);
      
      placeholderState.style.display = 'flex';
      loaderState.style.display = 'none';
      resultsState.style.display = 'none';
      runBtn.disabled = false;
    }
  });

  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(sqlOutput.textContent || '');
    const originalText = copyBtn.textContent;
    copyBtn.textContent = 'Copied!';
    setTimeout(() => { copyBtn.textContent = originalText; }, 2000);
  });

  async function analyzeData(data, dialect, file) {
    const formData = new FormData();
    formData.append("dialect", dialect);
    if (file) {
      formData.append("file", file);
    } else {
      formData.append("pasted_data", data);
    }

    const response = await fetch('/api/audit', {
      method: "POST",
      body: formData
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || "Failed to fetch from backend API.");
    }

    return await response.json();
  }

  function renderResults(result, dialect) {
    // Hide loader
    loaderState.style.display = 'none';
    
    // Clear previous cards
    auditCards.innerHTML = '';
    
    // Generate new cards
    if (result.issues && result.issues.length > 0) {
      result.issues.forEach(issue => {
        const card = document.createElement('div');
        card.className = `card ${issue.severity}`;
        
        card.innerHTML = `
          <div class="card-header">
            <span class="card-title">${issue.title} <span style="color:var(--text-muted); font-size:0.85em;">(${issue.column})</span></span>
            <span class="badge">${issue.severity}</span>
          </div>
          <div class="card-body">${issue.description}</div>
        `;
        
        auditCards.appendChild(card);
      });
    } else {
      auditCards.innerHTML = `
        <div class="card success">
           <div class="card-header">
             <span class="card-title">All Good!</span>
             <span class="badge">Success</span>
           </div>
           <div class="card-body">No data quality issues detected in this sample.</div>
        </div>
      `;
    }

    // Set SQL
    dialectLabel.textContent = dialect;
    sqlOutput.textContent = result.sql_script || '-- No optimizations needed.';
    
    // Show results
    resultsState.style.display = 'flex';
    runBtn.disabled = false;
  }
});
