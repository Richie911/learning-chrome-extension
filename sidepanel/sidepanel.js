// Conversational Learning Assistant - Sidebar Script

// DOM Elements
const statusDot = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');
const statusDetail = document.getElementById('statusDetail');
const conversationThread = document.getElementById('conversationThread');
const questionInput = document.getElementById('questionInput');
const charCount = document.getElementById('charCount');
const askBtn = document.getElementById('askBtn');
const loadingContainer = document.getElementById('loadingContainer');
const messageContainer = document.getElementById('messageContainer');
const exportSection = document.getElementById('exportSection');

// Difficulty buttons
const beginnerBtn = document.getElementById('beginnerBtn');
const intermediateBtn = document.getElementById('intermediateBtn');
const advancedBtn = document.getElementById('advancedBtn');

// Export buttons
// const exportHtmlBtn = document.getElementById('exportHtmlBtn');
// const exportPdfBtn = document.getElementById('exportPdfBtn');
// const exportDocxBtn = document.getElementById('exportDocxBtn');
// const clearChatBtn = document.getElementById('clearChatBtn');

// State
let selectedDifficulty = 'beginner';
let conversationHistory = [];
let isGenerating = false;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  checkAIStatus();
  setupEventListeners();
  loadConversationHistory();
});

// Setup event listeners
function setupEventListeners() {
  // Question input
  questionInput.addEventListener('input', updateCharCount);
  questionInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      askQuestion();
    }
  });

  // Ask button
  askBtn.addEventListener('click', askQuestion);

  // Difficulty buttons
  [beginnerBtn, intermediateBtn, advancedBtn].forEach(btn => {
    btn.addEventListener('click', () => selectDifficulty(btn.dataset.level));
  });

  // Example questions
  document.querySelectorAll('.example-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      questionInput.value = chip.dataset.question;
      updateCharCount();
      askQuestion();
    });
  });

  // Export buttons
  // exportHtmlBtn.addEventListener('click', () => exportConversation('html'));
  // exportPdfBtn.addEventListener('click', () => exportConversation('pdf'));
  // exportDocxBtn.addEventListener('click', () => exportConversation('docx'));
  // clearChatBtn.addEventListener('click', clearConversation);
}

// Update character count
function updateCharCount() {
  const length = questionInput.value.length;
  charCount.textContent = `${length} / 1000`;

  if (length > 900) {
    charCount.style.color = '#f44336';
  } else if (length > 800) {
    charCount.style.color = '#ff9800';
  } else {
    charCount.style.color = '';
  }
}

// Select difficulty
function selectDifficulty(level) {
  selectedDifficulty = level;

  [beginnerBtn, intermediateBtn, advancedBtn].forEach(btn => {
    btn.classList.remove('active');
  });

  const activeBtn = {
    beginner: beginnerBtn,
    intermediate: intermediateBtn,
    advanced: advancedBtn
  }[level];

  activeBtn.classList.add('active');
}

// Check AI status
async function checkAIStatus() {
  try {
    const response = await chrome.runtime.sendMessage({ action: 'checkAIAvailability' });

    if (response.available) {
      setStatus('ready', 'AI Ready', 'Ask me anything!');
    } else if (response.downloading) {
      setStatus('loading', 'Downloading...', 'AI model is being downloaded');
    } else {
      setStatus('error', 'AI Unavailable', response.error || 'Please enable Chrome AI');
    }
  } catch (error) {
    setStatus('error', 'Connection Error', 'Could not check AI status');
  }
}

// Set status indicator
function setStatus(type, text, detail = '') {
  statusDot.className = 'status-dot ' + type;
  statusText.textContent = text;
  statusDetail.textContent = detail;
}

// Ask question
async function askQuestion() {
  const question = questionInput.value.trim();

  if (!question || question.length < 3) {
    showMessage('error', 'Invalid Question', 'Please enter a question (at least 3 characters)');
    return;
  }

  if (isGenerating) {
    showMessage('warning', 'Please Wait', 'Still generating previous response');
    return;
  }

  // Add user question to conversation
  addMessageToThread('user', question);

  // Clear input
  questionInput.value = '';
  updateCharCount();

  // Show loading
  showLoading('Thinking...');
  isGenerating = true;
  askBtn.disabled = true;

  try {
    const response = await chrome.runtime.sendMessage({
      action: 'askLearningQuestion',
      data: {
        question: question,
        difficulty: selectedDifficulty,
        conversationHistory: conversationHistory.slice(-6) // Last 3 Q&A pairs
      }
    });

    hideLoading();
    isGenerating = false;
    askBtn.disabled = false;

    if (response.success) {
      // Add AI response to conversation
      addMessageToThread('assistant', response.answer);

      // Save to history
      conversationHistory.push({
        question: question,
        answer: response.answer,
        difficulty: selectedDifficulty,
        timestamp: Date.now()
      });
      saveConversationHistory();

      // Show export section if there's content
      if (conversationHistory.length > 0) {
        exportSection.style.display = 'block';
      }

    } else {
      showMessage('error', 'Generation Failed', response.error || 'An error occurred');
      askBtn.disabled = false;
    }
  } catch (error) {
    hideLoading();
    isGenerating = false;
    askBtn.disabled = false;
    showMessage('error', 'Error', error.message || 'Failed to get response');
  }
}

// Add message to conversation thread
function addMessageToThread(role, content) {
  const messageDiv = document.createElement('div');
  messageDiv.className = `conversation-message ${role}-message`;

  const avatar = document.createElement('div');
  avatar.className = 'message-avatar';
  avatar.textContent = role === 'user' ? '👤' : '🤖';

  const contentDiv = document.createElement('div');
  contentDiv.className = 'message-content-wrapper';

  const label = document.createElement('div');
  label.className = 'message-label';
  label.textContent = role === 'user' ? 'You' : 'AI Assistant';

  const text = document.createElement('div');
  text.className = 'message-text';
  text.innerHTML = formatMarkdown(content);

  contentDiv.appendChild(label);
  contentDiv.appendChild(text);

  messageDiv.appendChild(avatar);
  messageDiv.appendChild(contentDiv);

  // Remove welcome message if exists
  const welcomeMsg = conversationThread.querySelector('.welcome-message');
  if (welcomeMsg) {
    welcomeMsg.remove();
  }

  conversationThread.appendChild(messageDiv);

  // Scroll to bottom
  conversationThread.scrollTop = conversationThread.scrollHeight;
}

// Format markdown-like text
function formatMarkdown(text) {
  let formatted = escapeHtml(text);

  // Bold
  formatted = formatted.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

  // Lists
  formatted = formatted.replace(/^- (.+)$/gm, '<li>$1</li>');
  formatted = formatted.replace(/(<li>.*<\/li>\s*)+/gs, '<ul>$&</ul>');

  // Line breaks
  formatted = formatted.replace(/\n/g, '<br>');

  return formatted;
}

// Escape HTML
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Show loading
function showLoading(title) {
  loadingContainer.style.display = 'block';
  document.querySelector('.loading-title').textContent = title;
}

// Hide loading
function hideLoading() {
  loadingContainer.style.display = 'none';
}

// Show message
function showMessage(type, title, text) {
  const message = document.getElementById('message');
  const messageIcon = document.getElementById('messageIcon');
  const messageTitle = document.getElementById('messageTitle');
  const messageText = document.getElementById('messageText');

  message.className = 'message ' + type;
  messageTitle.textContent = title;
  messageText.textContent = text;

  const icons = {
    success: '✓',
    error: '✗',
    warning: '⚠',
    info: 'ℹ'
  };

  messageIcon.textContent = icons[type] || 'ℹ';
  messageContainer.style.display = 'block';

  setTimeout(() => {
    messageContainer.style.display = 'none';
  }, 5000);
}

// Export conversation
async function exportConversation(format) {
  if (conversationHistory.length === 0) {
    showMessage('warning', 'No Content', 'No conversation to export');
    return;
  }

  const content = generateExportContent(format);
  const filename = `learning-conversation-${new Date().toISOString().split('T')[0]}.${format === 'docx' ? 'doc' : format}`;

  if (format === 'html') {
    await saveAsHTML(content, filename);
  } else if (format === 'pdf') {
    await saveAsPDF(content, filename);
  } else if (format === 'docx') {
    await saveAsDOCX(content, filename);
  }

  showMessage('success', 'Exported!', `Saved as ${filename}`);
}

// Generate export content
function generateExportContent(format) {
  if (format === 'html') {
    return generateHTML();
  } else {
    return generatePlainText();
  }
}

// Generate HTML export
function generateHTML() {
  let html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Learning Conversation - ${new Date().toLocaleDateString()}</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            max-width: 800px;
            margin: 0 auto;
            padding: 40px 20px;
            line-height: 1.6;
            color: #333;
        }
        h1 {
            color: #2196F3;
            border-bottom: 3px solid #2196F3;
            padding-bottom: 10px;
        }
        .qa-pair {
            margin: 30px 0;
            padding: 20px;
            background: #f5f5f5;
            border-radius: 8px;
        }
        .question {
            font-weight: bold;
            color: #1976D2;
            margin-bottom: 10px;
        }
        .answer {
            color: #555;
        }
        .metadata {
            font-size: 0.9em;
            color: #999;
            margin-top: 10px;
        }
    </style>
</head>
<body>
    <h1>📚 Learning Conversation</h1>
    <p><strong>Date:</strong> ${new Date().toLocaleString()}</p>
    <p><strong>Total Questions:</strong> ${conversationHistory.length}</p>
    <hr>
`;

  conversationHistory.forEach((item, index) => {
    html += `
    <div class="qa-pair">
        <div class="question">❓ Question ${index + 1}: ${escapeHtml(item.question)}</div>
        <div class="answer">💡 ${escapeHtml(item.answer)}</div>
        <div class="metadata">Level: ${item.difficulty} • ${new Date(item.timestamp).toLocaleString()}</div>
    </div>
`;
  });

  html += `
    <hr>
    <p style="text-align: center; color: #999; font-size: 0.9em;">
        Generated by AI Learning Assistant
    </p>
</body>
</html>`;

  return html;
}

// Generate plain text
function generatePlainText() {
  let text = `LEARNING CONVERSATION\n`;
  text += `Date: ${new Date().toLocaleString()}\n`;
  text += `Total Questions: ${conversationHistory.length}\n`;
  text += `${'='.repeat(60)}\n\n`;

  conversationHistory.forEach((item, index) => {
    text += `Question ${index + 1}:\n${item.question}\n\n`;
    text += `Answer:\n${item.answer}\n\n`;
    text += `Level: ${item.difficulty} | ${new Date(item.timestamp).toLocaleString()}\n`;
    text += `${'-'.repeat(60)}\n\n`;
  });

  text += `Generated by AI Learning Assistant\n`;
  return text;
}

// Save as HTML
async function saveAsHTML(content, filename) {
  const blob = new Blob([content], { type: 'text/html' });
  await downloadFile(blob, filename);
}

// Save as PDF (HTML for print)
async function saveAsPDF(content, filename) {
  const blob = new Blob([content], { type: 'text/html' });
  await downloadFile(blob, filename.replace('.pdf', '.html'));
  showMessage('info', 'PDF Export', 'Open the HTML file and print to PDF (Ctrl+P)');
}

// Save as DOCX (rich text)
async function saveAsDOCX(content, filename) {
  const plainText = generatePlainText();
  const blob = new Blob([plainText], { type: 'text/plain' });
  await downloadFile(blob, filename);
  showMessage('info', 'DOCX Export', 'Saved as plain text (.doc) - open in Word to format');
}

// Download file
async function downloadFile(blob, filename) {
  const url = URL.createObjectURL(blob);

  try {
    const fileHandle = await window.showSaveFilePicker({
      suggestedName: filename,
      types: [{
        description: 'File',
        accept: { 'text/html': ['.html'], 'text/plain': ['.txt', '.doc'] }
      }]
    });

    const writable = await fileHandle.createWritable();
    await writable.write(blob);
    await writable.close();
  } catch (error) {
    if (error.name !== 'AbortError') {
      // Fallback to downloads API
      chrome.downloads.download({
        url: url,
        filename: filename,
        saveAs: true
      });
    }
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Clear conversation
function clearConversation() {
  if (!confirm('Clear all conversation history?')) return;

  conversationHistory = [];
  saveConversationHistory();

  conversationThread.innerHTML = `
    <div class="welcome-message">
      <h3>👋 Welcome!</h3>
      <p>Ask me anything you want to learn about!</p>
    </div>
  `;

  exportSection.style.display = 'none';
  showMessage('success', 'Cleared', 'Conversation history cleared');
}

// Save conversation history
function saveConversationHistory() {
  chrome.storage.local.set({ conversationHistory: conversationHistory });
}

// Load conversation history
function loadConversationHistory() {
  chrome.storage.local.get(['conversationHistory'], (result) => {
    if (result.conversationHistory && result.conversationHistory.length > 0) {
      conversationHistory = result.conversationHistory;

      // Restore conversation
      conversationThread.innerHTML = '';
      conversationHistory.forEach(item => {
        addMessageToThread('user', item.question);
        addMessageToThread('assistant', item.answer);
      });

      exportSection.style.display = 'block';
    }
  });
}

// Periodic AI status check
setInterval(checkAIStatus, 30000);
