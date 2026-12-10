// ============ LEVELS PAGE LOGIC ============
let isDarkMode = false;

const themeBtn = document.getElementById('btn-theme');
const levelGrid = document.getElementById('level-grid');
const statusText = document.getElementById('status-text');

const TOTAL_LEVELS = 10;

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

  renderLevelGrid();
  setupEventListeners();
}

function setupEventListeners() {
  themeBtn.addEventListener('click', toggleTheme);
}

function toggleTheme() {
  isDarkMode = !isDarkMode;
  document.documentElement.setAttribute('data-theme', isDarkMode ? 'dark' : 'light');
  themeBtn.textContent = isDarkMode ? '🌙' : '☀️';
  themeBtn.setAttribute('aria-label', isDarkMode ? 'Switch to light mode' : 'Switch to dark mode');
  localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
}

function renderLevelGrid() {
  levelGrid.innerHTML = '';

  const completedLevels = JSON.parse(localStorage.getItem('completedLevels') || '[]');

  for (let i = 1; i <= TOTAL_LEVELS; i++) {
    const card = document.createElement('a');
    card.className = 'level-card';
    const isUnlocked = i === 1 || completedLevels.includes(i - 1);

    if (isUnlocked) {
      card.href = `level-${i}.html`;
      card.addEventListener('click', () => {
        updateStatus(`Starting Level ${i}...`);
      });
    } else {
      card.classList.add('locked');
      card.href = '#';
      card.addEventListener('click', (e) => {
        e.preventDefault();
        updateStatus(`Level ${i} is locked. Complete previous levels to unlock.`);
      });
    }

    card.innerHTML = `
      <div class="level-number">${i}</div>
      <div class="level-label">Level ${i}</div>
    `;

    levelGrid.appendChild(card);
  }
}

function updateStatus(message) {
  statusText.textContent = message;
}

// ============ START ============
init();