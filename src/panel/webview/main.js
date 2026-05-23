// DevBrief Webview Main Script
// Handles state management, DOM rendering, tab switching, and host communications.

(function () {
  const vscode = acquireVsCodeApi();

  // Elements
  const viewWelcome = document.getElementById('view-welcome');
  const viewLoading = document.getElementById('view-loading');
  const viewDashboard = document.getElementById('view-dashboard');
  const loaderTitle = document.getElementById('loader-title');

  const btnAnalyze = document.getElementById('btn-analyze');
  const btnRefresh = document.getElementById('btn-refresh');

  const tabs = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');

  // Overview Elements
  const headingProjectName = document.getElementById('project-name-heading');
  const containerBadges = document.getElementById('badges-container');
  const statProjectType = document.getElementById('stat-project-type');
  const statArchitecture = document.getElementById('stat-architecture');
  const statLanguage = document.getElementById('stat-language');
  const statLoc = document.getElementById('stat-loc');

  // Complexity Elements
  const complexityLabel = document.getElementById('complexity-label');
  const complexityFill = document.getElementById('complexity-fill');
  const complexityScore = document.getElementById('complexity-score');
  const breakdownDiversity = document.getElementById('breakdown-diversity');
  const breakdownFeatures = document.getElementById('breakdown-features');
  const breakdownSize = document.getElementById('breakdown-size');
  const breakdownIntegration = document.getElementById('breakdown-integration');
  const textJustification = document.getElementById('complexity-justification');

  // README Elements
  const codeReadme = document.getElementById('code-readme');
  const btnCopyReadme = document.getElementById('btn-copy-readme');
  const btnExportReadme = document.getElementById('btn-export-readme');

  // Resume Elements
  const textResumeImpact = document.getElementById('resume-impact');
  const textResumeAts = document.getElementById('resume-ats');
  const textResumeLong = document.getElementById('resume-long');
  const textResumeShort = document.getElementById('resume-short');

  // Interview & LinkedIn Elements
  const containerAccordion = document.getElementById('interview-accordion');
  const codeLinkedin = document.getElementById('code-linkedin');
  const btnCopyLinkedin = document.getElementById('btn-copy-linkedin');

  // State cache
  let currentAnalysis = null;
  let currentContent = null;

  // Initialize
  vscode.postMessage({ type: 'READY' });

  // Tab switching
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const targetPanel = tab.getAttribute('data-tab');

      // Update active tab button
      tabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');

      // Update active panel
      tabPanels.forEach((panel) => {
        if (panel.id === targetPanel) {
          panel.classList.add('active');
        } else {
          panel.classList.remove('active');
        }
      });
    });
  });

  // Action listeners
  btnAnalyze.addEventListener('click', () => {
    const emptyState = document.getElementById('cb-empty-state');
    if (emptyState) emptyState.style.display = 'none';
    vscode.postMessage({ type: 'ANALYZE_PROJECT' });
  });

  btnRefresh.addEventListener('click', () => {
    vscode.postMessage({ type: 'REFRESH' });
  });

  btnCopyReadme.addEventListener('click', () => {
    if (currentContent) {
      vscode.postMessage({
        type: 'COPY_TEXT',
        payload: { content: currentContent.readme, label: 'README.md' }
      });
      flashButton(btnCopyReadme);
    }
  });

  const copyReadmeBtn = document.getElementById('copy-readme-btn');
  if (copyReadmeBtn) {
    copyReadmeBtn.addEventListener('click', () => {
      const content = document.getElementById('readme-content');
      if (content) {
        vscode.postMessage({
          type: 'COPY_TEXT',
          payload: {
            content: content.textContent || content.innerText || '',
            label: 'README'
          }
        });
        copyReadmeBtn.textContent = '✓';
        copyReadmeBtn.classList.add('copied');
        setTimeout(() => {
          copyReadmeBtn.textContent = '⧉';
          copyReadmeBtn.classList.remove('copied');
        }, 2000);
      }
    });
  }

  btnExportReadme.addEventListener('click', () => {
    vscode.postMessage({ type: 'EXPORT_README' });
  });

  btnCopyLinkedin.addEventListener('click', () => {
    if (currentContent) {
      vscode.postMessage({
        type: 'COPY_TEXT',
        payload: { content: currentContent.linkedin.fullText, label: 'LinkedIn Post' }
      });
      flashButton(btnCopyLinkedin);
    }
  });

  // Individual copy handlers for resume bullets
  document.querySelectorAll('.btn-copy-bullet').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const textElement = document.getElementById(targetId);
      if (textElement) {
        let label = 'Resume Bullet';
        if (targetId.includes('impact')) {label = 'Impact-Focused Bullet';}
        if (targetId.includes('ats')) {label = 'ATS-Optimized Bullet';}
        if (targetId.includes('long')) {label = 'Detailed Bullet';}
        if (targetId.includes('short')) {label = 'Short Bullet';}

        vscode.postMessage({
          type: 'COPY_TEXT',
          payload: { content: textElement.textContent, label }
        });
        flashButton(btn, '✔️');
      }
    });
  });

  // Handle messages from the extension host
  window.addEventListener('message', (event) => {
    const msg = event.data;

    switch (msg.type) {
      case 'ANALYSIS_START':
        showLoadingState();
        break;

      case 'ANALYSIS_COMPLETE': {
        const emptyState = document.getElementById('cb-empty-state');
        if (emptyState) emptyState.style.display = 'none';
        currentAnalysis = msg.payload.analysis;
        currentContent = msg.payload.content;
        renderDashboard();
        break;
      }

      case 'ANALYSIS_ERROR': {
        const emptyState = document.getElementById('cb-empty-state');
        if (emptyState) {
          emptyState.style.display = 'flex';
          const subtitle = emptyState.querySelector('.cb-empty-subtitle');
          if (subtitle) subtitle.textContent = 'Analysis failed. Please try again.';
        }
        showErrorState(msg.payload.message);
        break;
      }

      case 'COPY_SUCCESS':
        // Log copy confirmation
        break;

      case 'EXPORT_SUCCESS':
        btnExportReadme.textContent = '💾 Exported!';
        setTimeout(() => {
          btnExportReadme.textContent = '💾 Export';
        }, 3000);
        break;
    }
  });

  // Render helpers
  function showLoadingState() {
    viewWelcome.classList.remove('active');
    viewDashboard.classList.remove('active');
    viewLoading.classList.add('active');

    // Dynamic scanning labels to give a nice polished feel
    const stages = [
      'Scanning workspace...',
      'Locating package files...',
      'Parsing imports offline...',
      'Running classifiers...',
      'Scoring complexity matrix...',
      'Formulating collateral...'
    ];
    let i = 0;
    loaderTitle.textContent = stages[i];
    const timer = setInterval(() => {
      if (!viewLoading.classList.contains('active')) {
        clearInterval(timer);
        return;
      }
      i = (i + 1) % stages.length;
      loaderTitle.textContent = stages[i];
    }, 1500);
  }

  function showErrorState(errorMsg) {
    viewLoading.classList.remove('active');
    viewDashboard.classList.remove('active');
    viewWelcome.classList.add('active');

    alert(`Error running analysis:\n${errorMsg}`);
  }

  function renderDashboard() {
    viewLoading.classList.remove('active');
    viewWelcome.classList.remove('active');
    viewDashboard.classList.add('active');
    btnRefresh.style.display = 'block';

    // Set header
    headingProjectName.textContent = currentAnalysis.projectName;

    // Render badges row
    renderBadges(currentContent.badges);

    // Set stats
    statProjectType.textContent = capitalize(currentAnalysis.projectType.replace(/-/g, ' '));
    statArchitecture.textContent = currentAnalysis.architecture.toUpperCase();
    statLanguage.textContent = currentAnalysis.primaryLanguage;
    statLoc.textContent = currentAnalysis.estimatedLOC.toLocaleString() + ' LOC';

    // Set complexity
    const comp = currentAnalysis.complexity;
    complexityLabel.textContent = comp.label;
    
    // Assign label color class
    complexityLabel.className = 'complexity-tag';
    if (comp.label === 'Beginner') {complexityLabel.style.backgroundColor = 'var(--vscode-charts-green, #388a34)';}
    else if (comp.label === 'Intermediate') {complexityLabel.style.backgroundColor = 'var(--vscode-charts-yellow, #c49a02)';}
    else if (comp.label === 'Advanced') {complexityLabel.style.backgroundColor = 'var(--vscode-charts-orange, #c95d02)';}
    else if (comp.label === 'Expert') {complexityLabel.style.backgroundColor = 'var(--vscode-charts-red, #c92202)';}

    complexityFill.style.width = `${comp.total}%`;
    complexityScore.textContent = `${comp.total}/100`;

    breakdownDiversity.textContent = `${comp.breakdown.techDiversity}/25`;
    breakdownFeatures.textContent = `${comp.breakdown.featureCount}/25`;
    breakdownSize.textContent = `${comp.breakdown.codebaseSize}/25`;
    breakdownIntegration.textContent = `${comp.breakdown.integrationDepth}/25`;
    textJustification.textContent = comp.justification;

    // Set README
    codeReadme.textContent = currentContent.readme;

    // Set Resume Bullets
    textResumeImpact.textContent = currentContent.resume.impactFocused;
    textResumeAts.textContent = currentContent.resume.atsOptimized;
    textResumeLong.textContent = currentContent.resume.long;
    textResumeShort.textContent = currentContent.resume.short;

    // Set LinkedIn
    codeLinkedin.textContent = currentContent.linkedin.fullText;

    // Set Interview Accordion
    renderInterviewAccordion(currentContent.interviewPoints);
  }

  function renderBadges(badgesMarkdown) {
    containerBadges.innerHTML = '';
    
    // Simple regex parser for Markdown images: ![Alt](Url)
    const regex = /!\[([^\]]*)\]\(([^)]*)\)/g;
    let match;
    while ((match = regex.exec(badgesMarkdown)) !== null) {
      const alt = match[1];
      const url = match[2];
      const img = document.createElement('img');
      img.src = url;
      img.alt = alt;
      img.className = 'shields-badge';
      img.style.marginRight = '4px';
      img.style.marginBottom = '4px';
      containerBadges.appendChild(img);
    }
  }

  function renderInterviewAccordion(points) {
    containerAccordion.innerHTML = '';

    points.forEach((point, index) => {
      const item = document.createElement('div');
      item.className = 'accordion-item';

      const header = document.createElement('div');
      header.className = 'accordion-header';
      header.innerHTML = `
        <h4 class="accordion-title">${point.topic}</h4>
        <span class="accordion-icon">▶</span>
      `;

      const content = document.createElement('div');
      content.className = 'accordion-content';
      content.innerHTML = `
        <p><span class="qa-label">Explanation:</span> ${point.explanation}</p>
        <p><span class="qa-label">Likely Follow-up:</span> <em>${point.likelyFollowUp}</em></p>
        <p><span class="qa-label">Suggested STAR Answer:</span></p>
        <div class="qa-answer">${point.suggestedAnswer}</div>
      `;

      header.addEventListener('click', () => {
        const isActive = item.classList.contains('active');
        
        // Close all accordion items
        document.querySelectorAll('.accordion-item').forEach((i) => i.classList.remove('active'));

        if (!isActive) {
          item.classList.add('active');
        }
      });

      item.appendChild(header);
      item.appendChild(content);
      containerAccordion.appendChild(item);
    });
  }

  // Flash copied feedback
  function flashButton(btn, successChar = '✔️') {
    const originalText = btn.textContent;
    btn.textContent = originalText.startsWith('📋') ? `📋 Copied!` : successChar;
    btn.style.opacity = '0.7';
    setTimeout(() => {
      btn.textContent = originalText;
      btn.style.opacity = '1';
    }, 2000);
  }

  function capitalize(str) {
    return str.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  }
})();
