// ============ BASE LEVEL CLASS ============
// Base class for all levels - handles common functionality

import { CircuitSimulator } from './circuit-logic.js';
import { renderPalette, renderCanvas, updateWires, drawWire, getPortCenter, renderInspector, setRemoveWire, updatePortStates } from './ui-render.js';
import { GATE_TYPES } from './gate-types.js';
import { LEVEL_CONFIGS } from './level-config.js';

export class BaseLevel {
  constructor(levelNumber) {
    this.levelNumber = levelNumber;
    this.config = LEVEL_CONFIGS[levelNumber];
    this.simulator = new CircuitSimulator();
    this.selectedGateId = null;
    this.connectingFrom = null;
    this.draggingGateId = null;
    this.dragOffset = { x: 0, y: 0 };
    this.isDarkMode = false;
    this.levelComplete = false;

    // DOM elements
    this.canvas = document.getElementById('canvas');
    this.wireLayer = document.getElementById('wire-layer');
    this.palette = document.getElementById('palette');
    this.inspectorInfo = document.getElementById('inspector-gate-info');
    this.truthTableContainer = document.getElementById('truth-table-container');
    this.themeBtn = document.getElementById('btn-theme');
    this.btnCheck = document.getElementById('btn-check');
    this.btnNext = document.getElementById('btn-next');
    this.levelGoalEl = document.getElementById('level-goal');

    // Bind methods
    this.handleGlobalMouseMove = this.handleGlobalMouseMove.bind(this);
    this.handleGlobalMouseUp = this.handleGlobalMouseUp.bind(this);
    this.handleGlobalTouchMove = this.handleGlobalTouchMove.bind(this);
    this.handleGlobalTouchEnd = this.handleGlobalTouchEnd.bind(this);
    this.handleWireDrag = this.handleWireDrag.bind(this);
    this.handleWireUp = this.handleWireUp.bind(this);
    this.handleWireDragTouch = this.handleWireDragTouch.bind(this);
    this.handleWireUpTouch = this.handleWireUpTouch.bind(this);
    this.handleKeyDown = this.handleKeyDown.bind(this);
  }

  init() {
    // Load saved theme preference
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      this.isDarkMode = savedTheme === 'dark';
      document.documentElement.setAttribute('data-theme', savedTheme);
      this.themeBtn.textContent = this.isDarkMode ? '🌙' : '☀️';
      this.themeBtn.setAttribute('aria-label', this.isDarkMode ? 'Switch to light mode' : 'Switch to dark mode');
    }

    // Attach level instance to window for global access (needed for toggleInput)
    window.level = this;

    this.renderLevelGoal();
    this.renderPalette();
    this.setupEventListeners();
    this.setupWiring();

    // Add initial circuit based on level config
    const setup = this.config.initialSetup || { inputs: 2, outputs: 1 };

    // Add inputs
    for (let i = 0; i < setup.inputs; i++) {
      this.simulator.addGate('INPUT', 80, 80 + (i * 140));
    }

    // Add outputs
    const outputCount = setup.outputs;
    for (let i = 0; i < outputCount; i++) {
      const output = this.simulator.addGate('OUTPUT', 520, 80 + (i * 140));
      if (outputCount > 1) {
        output.outputName = i === 0 ? 'Sum' : 'Carry';
      }
    }

    this.updateAll();
  }

  renderLevelGoal() {
    this.levelGoalEl.innerHTML = `
      <div class="level-goal-title">${this.config.title}</div>
      ${this.config.description}
    `;
  }

  renderPalette() {
    renderPalette(this.palette, this.config.allowedGates, this.canvas, (type, x, y) => this.addGate(type, x, y));
  }

  setupWiring() {
    setRemoveWire((wireId) => this.removeWire(wireId));
  }

  setupEventListeners() {
    document.getElementById('btn-add-input').addEventListener('click', () => this.addGate('INPUT', 50, 100));
    document.getElementById('btn-add-output').addEventListener('click', () => this.addGate('OUTPUT', 400, 100));
    document.getElementById('btn-reset').addEventListener('click', () => this.resetLevel());
    document.getElementById('btn-remove-block').addEventListener('click', () => {
      if (this.selectedGateId) this.removeGate(this.selectedGateId);
    });
    this.themeBtn.addEventListener('click', () => this.toggleTheme());
    this.btnCheck.addEventListener('click', () => this.checkSolution());
    this.btnNext.addEventListener('click', () => this.goToNextLevel());

    this.canvas.addEventListener('dragover', (e) => e.preventDefault());
    this.canvas.addEventListener('drop', (e) => this.handleDrop(e));

    this.canvas.addEventListener('click', (e) => {
      if (e.target === this.canvas || e.target === this.wireLayer) {
        this.deselectGate();
      }
    });

    // Touch tap to deselect (for mobile)
    this.canvas.addEventListener('touchend', (e) => {
      if (e.target === this.canvas || e.target === this.wireLayer) {
        this.deselectGate();
      }
    }, { passive: true });

    // Global drag handlers - attached ONCE
    document.addEventListener('mousemove', this.handleGlobalMouseMove);
    document.addEventListener('mouseup', this.handleGlobalMouseUp);
    document.addEventListener('touchmove', this.handleGlobalTouchMove, { passive: false });
    document.addEventListener('touchend', this.handleGlobalTouchEnd);
    document.addEventListener('touchcancel', this.handleGlobalTouchEnd);

    document.addEventListener('keydown', this.handleKeyDown);
  }

  handleDrop(e) {
    e.preventDefault();
    const type = e.dataTransfer.getData('text/plain');
    if (!type || !GATE_TYPES[type] || !this.config.allowedGates.includes(type)) return;
    const rect = this.canvas.getBoundingClientRect();
    this.addGate(type, e.clientX - rect.left - 60, e.clientY - rect.top - 40);
  }

  toggleTheme() {
    this.isDarkMode = !this.isDarkMode;
    document.documentElement.setAttribute('data-theme', this.isDarkMode ? 'dark' : 'light');
    this.themeBtn.textContent = this.isDarkMode ? '🌙' : '☀️';
    this.themeBtn.setAttribute('aria-label', this.isDarkMode ? 'Switch to light mode' : 'Switch to dark mode');
    localStorage.setItem('theme', this.isDarkMode ? 'dark' : 'light');
  }

  handleGlobalMouseMove(e) {
    if (this.draggingGateId !== null) {
      const gate = this.simulator.findGate(this.draggingGateId);
      if (!gate) return;

      const rect = this.canvas.getBoundingClientRect();
      gate.x = Math.max(0, Math.min(rect.width - 120, e.clientX - rect.left - this.dragOffset.x));
      gate.y = Math.max(0, Math.min(rect.height - 90, e.clientY - rect.top - this.dragOffset.y));

      // Only update the gate's position and wires - no full re-render
      const gateEl = this.canvas.querySelector(`.gate[data-id="${gate.id}"]`);
      if (gateEl) {
        gateEl.style.left = gate.x + 'px';
        gateEl.style.top = gate.y + 'px';
      }
      this.simulator.computeLogic();
      updatePortStates(this.canvas, this.simulator.getGates(), this.simulator.getWires());
      this.updateWires();
    }
  }

  handleGlobalMouseUp() {
    if (this.draggingGateId !== null) {
      this.draggingGateId = null;
      this.dragOffset = { x: 0, y: 0 };
    }
  }

  handleGlobalTouchMove(e) {
    if (this.draggingGateId !== null) {
      e.preventDefault();
      const touch = e.touches[0];
      const mouseEvent = {
        clientX: touch.clientX,
        clientY: touch.clientY
      };
      this.handleGlobalMouseMove(mouseEvent);
    }
  }

  handleGlobalTouchEnd() {
    if (this.draggingGateId !== null) {
      this.draggingGateId = null;
      this.dragOffset = { x: 0, y: 0 };
    }
  }

  handleKeyDown(e) {
    if ((e.key === 'Delete' || e.key === 'Backspace') && this.selectedGateId) {
      this.removeGate(this.selectedGateId);
    }
    if (e.key === 'Escape') this.cancelConnection();
  }

  // ============ CORE LOGIC ============
  addGate(type, x, y) {
    const gate = this.simulator.addGate(type, x, y);
    this.updateAll();
    this.selectGate(gate.id);
    return gate;
  }

  removeGate(id) {
    this.simulator.removeGate(id);
    if (this.selectedGateId === id) this.deselectGate();
    this.updateAll();
  }

  removeWire(wireId) {
    this.simulator.removeWire(wireId);
    this.updateAll();
  }

  selectGate(id) {
    this.selectedGateId = id;
    this.updateAll();
    this.renderInspector();
  }

  deselectGate() {
    this.selectedGateId = null;
    this.updateAll();
    this.renderInspector();
  }

  updateAll() {
    this.simulator.computeLogic();
    this.renderCanvas();
    this.updateWires();
    this.renderStats();
    this.renderInspector();
    this.checkLevelProgress();
  }

  renderCanvas() {
    renderCanvas(
      this.canvas,
      this.wireLayer,
      this.simulator.getGates(),
      this.simulator.getWires(),
      this.selectedGateId,
      this.connectingFrom,
      getPortCenter,
      drawWire
    );

    // Re-attach event listeners after render
    this.attachPortListeners();
    this.attachGateDragListeners();
  }

  attachPortListeners() {
    // Input ports
    this.canvas.querySelectorAll('.port.input').forEach(port => {
      const gateEl = port.closest('.gate');
      const gateId = parseInt(gateEl.dataset.id);
      const ports = Array.from(gateEl.querySelectorAll('.port.input'));
      const toIndex = ports.indexOf(port);

      // Mouse event for desktop
      port.addEventListener('mouseup', (e) => {
        if (this.connectingFrom) {
          this.completeConnection(gateId, toIndex);
          e.stopPropagation();
        }
      });
      // Touch event for mobile - tap to complete connection
      port.addEventListener('touchend', (e) => {
        if (this.connectingFrom) {
          this.completeConnection(gateId, toIndex);
          e.stopPropagation();
          e.preventDefault();
        }
      }, { passive: false });
    });

    // Output ports
    this.canvas.querySelectorAll('.port.output').forEach(port => {
      const gateEl = port.closest('.gate');
      const gateId = parseInt(gateEl.dataset.id);

      // Mouse event for desktop
      port.addEventListener('mousedown', (e) => {
        e.stopPropagation();
        this.startConnection(gateId);
      });
      // Touch event for mobile - tap to start connection
      port.addEventListener('touchstart', (e) => {
        e.stopPropagation();
        e.preventDefault();
        this.startConnection(gateId);
      }, { passive: false });
    });
  }

  attachGateDragListeners() {
    let lastTouchTime = 0;

    this.canvas.querySelectorAll('.gate').forEach(el => {
      // Dragging - only on the gate body, not ports (mouse)
      el.addEventListener('mousedown', (e) => {
        if (e.target.classList.contains('port') || e.target.classList.contains('input-toggle')) return;
        this.draggingGateId = parseInt(el.dataset.id);
        this.canvas.querySelectorAll('.gate').forEach(g => g.classList.remove('selected'));
        el.classList.add('selected');
        this.selectedGateId = this.draggingGateId;
        this.renderInspector();
        const gateRect = el.getBoundingClientRect();
        this.dragOffset = { x: e.clientX - gateRect.left, y: e.clientY - gateRect.top };
        e.preventDefault();
      });

      // Touch drag support
      el.addEventListener('touchstart', (e) => {
        if (e.target.classList.contains('port') || e.target.classList.contains('input-toggle')) return;
        this.draggingGateId = parseInt(el.dataset.id);

        // Double-tap detection - remove gate on quick second tap
        const now = Date.now();
        if (now - lastTouchTime < 300) {
          e.preventDefault();
          this.removeGate(this.draggingGateId);
          return;
        }
        lastTouchTime = now;

        this.canvas.querySelectorAll('.gate').forEach(g => g.classList.remove('selected'));
        el.classList.add('selected');
        this.selectedGateId = this.draggingGateId;
        this.renderInspector();
        const gateRect = el.getBoundingClientRect();
        const touch = e.touches[0];
        this.dragOffset = { x: touch.clientX - gateRect.left, y: touch.clientY - gateRect.top };
        e.preventDefault();
      }, { passive: false });
    });
  }

  startConnection(gateId) {
    this.connectingFrom = gateId;
    this.canvas.classList.add('connecting');
    document.addEventListener('mousemove', this.handleWireDrag);
    document.addEventListener('mouseup', this.handleWireUp);
    document.addEventListener('touchmove', this.handleWireDragTouch, { passive: false });
    document.addEventListener('touchend', this.handleWireUpTouch);
    document.addEventListener('touchcancel', this.handleWireUpTouch);
  }

  handleWireDragTouch(e) {
    if (!this.connectingFrom) return;
    e.preventDefault();
    const touch = e.touches[0];
    const mouseEvent = {
      clientX: touch.clientX,
      clientY: touch.clientY
    };
    this.handleWireDrag(mouseEvent);
  }

  handleWireUpTouch(e) {
    if (!this.connectingFrom) return;
    const touch = e.changedTouches[0];
    const element = document.elementFromPoint(touch.clientX, touch.clientY);
    if (element && element.classList.contains('port') && element.classList.contains('input')) {
      const toGateId = parseInt(element.closest('.gate').dataset.id);
      const ports = Array.from(element.closest('.gate').querySelectorAll('.port.input'));
      const toIndex = ports.indexOf(element);
      this.completeConnection(toGateId, toIndex);
    } else {
      this.cancelConnection();
    }
  }

  handleWireDrag(e) {
    if (!this.connectingFrom) return;
    this.updateWires(e);
  }

  handleWireUp(e) {
    if (!e.target.classList.contains('input')) {
      this.cancelConnection();
    }
  }

  completeConnection(toGateId, toIndex) {
    if (!this.connectingFrom) return;

    this.simulator.connect(this.connectingFrom, toGateId, toIndex);

    this.cancelConnection();
    this.updateAll();
  }

  cancelConnection() {
    this.connectingFrom = null;
    this.canvas.classList.remove('connecting');
    document.removeEventListener('mousemove', this.handleWireDrag);
    document.removeEventListener('mouseup', this.handleWireUp);
    document.removeEventListener('touchmove', this.handleWireDragTouch);
    document.removeEventListener('touchend', this.handleWireUpTouch);
    document.removeEventListener('touchcancel', this.handleWireUpTouch);
    this.updateWires();
  }

  updateWires(e) {
    updateWires(this.wireLayer, this.canvas, this.simulator.getGates(), this.simulator.getWires(), this.connectingFrom, getPortCenter, drawWire, e);
  }

  renderInspector() {
    renderInspector(
      this.inspectorInfo,
      this.truthTableContainer,
      this.selectedGateId,
      this.simulator.getGates(),
      this.simulator.getWires()
    );
  }

  renderStats() {
    document.getElementById('stats-text').textContent = `${this.simulator.getGates().length} blocks • ${this.simulator.getWires().length} connections`;
  }

  checkLevelProgress() {
    // Check if we have the minimum required gates
    const gates = this.simulator.getGates();
    const inputs = gates.filter(g => g.type === 'INPUT');
    const outputs = gates.filter(g => g.type === 'OUTPUT');

    let hasMinSetup = inputs.length >= (this.config.requiredGates.INPUT || 2) &&
                      outputs.length >= (this.config.requiredGates.OUTPUT || 1);

    // Check for required logic gates
    for (const [gateType, count] of Object.entries(this.config.requiredGates)) {
      if (gateType !== 'INPUT' && gateType !== 'OUTPUT') {
        const typeGates = gates.filter(g => g.type === gateType);
        if (typeGates.length < count) {
          hasMinSetup = false;
          break;
        }
      }
    }

    this.btnCheck.disabled = !hasMinSetup || this.levelComplete;
  }

  checkSolution() {
    // Handle levels with 2 outputs (like half adder, full adder)
    if (this.config.expectedTruthTable2) {
      this.checkSolutionDualOutput();
      return;
    }

    const result = this.simulator.testTruthTable(this.config.expectedTruthTable);
    if (result.success) {
      this.onLevelComplete();
    } else {
      this.updateStatus(result.message);
    }
  }

  checkSolutionDualOutput() {
    const inputGates = this.simulator.getGates().filter(g => g.type === 'INPUT');
    const outputGates = this.simulator.getGates().filter(g => g.type === 'OUTPUT');

    if (outputGates.length < 2 || inputGates.length < this.config.expectedTruthTable[0].inputs.length) {
      this.updateStatus('Need at least 2 output blocks and correct number of inputs!');
      return;
    }

    // Save original states
    const originalStates = inputGates.map(g => g.state);

    let allCorrect = true;

    for (const testCase of this.config.expectedTruthTable) {
      // Set input states
      testCase.inputs.forEach((val, i) => {
        if (inputGates[i]) inputGates[i].state = Boolean(val);
      });

      this.simulator.computeLogic();

      // Check both outputs
      if (outputGates[0].output !== Boolean(testCase.output)) {
        allCorrect = false;
        break;
      }
    }

    // Check second truth table (carry)
    for (const testCase of this.config.expectedTruthTable2) {
      testCase.inputs.forEach((val, i) => {
        if (inputGates[i]) inputGates[i].state = Boolean(val);
      });

      this.simulator.computeLogic();

      if (outputGates[1].output !== Boolean(testCase.output)) {
        allCorrect = false;
        break;
      }
    }

    // Restore original states
    inputGates.forEach((g, i) => g.state = originalStates[i]);
    this.simulator.computeLogic();

    if (allCorrect) {
      this.onLevelComplete();
    } else {
      this.updateStatus('Not quite right. Check your wiring and try again.');
    }
  }

  onLevelComplete() {
    this.levelComplete = true;
    this.btnCheck.disabled = true;
    this.btnCheck.textContent = '✓ Solved!';
    this.btnNext.style.display = 'block';
    this.updateStatus(`${this.config.title} complete! The circuit works perfectly.`);

    const completed = JSON.parse(localStorage.getItem('completedLevels') || '[]');
    if (!completed.includes(this.levelNumber)) {
      completed.push(this.levelNumber);
      localStorage.setItem('completedLevels', JSON.stringify(completed));
    }
  }

  goToNextLevel() {
    if (this.config.nextLevel) {
      window.location.href = `level-${this.config.nextLevel}.html`;
    }
  }

  resetLevel() {
    if (confirm('Reset this level?')) {
      this.simulator.reset();
      this.selectedGateId = null;
      this.levelComplete = false;
      this.btnCheck.disabled = true;
      this.btnCheck.textContent = 'Check Solution';
      this.btnNext.style.display = 'none';
      this.init();
    }
  }

  updateStatus(message) {
    document.getElementById('status-text').textContent = message;
  }
}

// Global function for input toggle (called from ui-render.js onclick)
window.toggleInput = function(gateId) {
  if (window.level) {
    const gate = window.level.simulator.findGate(gateId);
    if (gate && gate.type === 'INPUT') {
      gate.state = !gate.state;
      window.level.updateAll();
    }
  }
};