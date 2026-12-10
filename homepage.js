// ============ HOMEPAGE LOGIC ============
let isDarkMode = false;

const themeBtn = document.getElementById('btn-theme');
const btnPlayground = document.getElementById('btn-playground');
const btnLevels = document.getElementById('btn-levels');
const statusText = document.getElementById('status-text');

// ============ INIT ============
function init() {
  // Load saved theme preference
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme) {
    isDarkMode = savedTheme === 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    themeBtn.textContent = isDarkMode ? '🌙' : '☀️';
    themeBtn.setAttribute('aria-label', isDarkMode ? 'Switch to light mode' : 'Switch to dark mode');
  }

  setupEventListeners();
}

function setupEventListeners() {
  themeBtn.addEventListener('click', toggleTheme);
  btnPlayground.addEventListener('click', () => navigateTo('playground'));
  btnLevels.addEventListener('click', () => navigateTo('levels'));
}

function toggleTheme() {
  isDarkMode = !isDarkMode;
  document.documentElement.setAttribute('data-theme', isDarkMode ? 'dark' : 'light');
  themeBtn.textContent = isDarkMode ? '🌙' : '☀️';
  themeBtn.setAttribute('aria-label', isDarkMode ? 'Switch to light mode' : 'Switch to dark mode');
  localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
}

function navigateTo(mode) {
  if (mode === 'playground') {
    window.location.href = 'playground.html';
  } else if (mode === 'levels') {
    window.location.href = 'levels.html';
  }
}

function updateStatus(message) {
  statusText.textContent = message;
}

// ============ START ============
init();