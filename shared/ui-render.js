// ============ UI RENDERING ============
// Shared UI rendering logic used across all levels and playground

import { GATE_TYPES } from './gate-types.js';

// ============ PALETTE RENDERING ============
export function renderPalette(paletteElement, allowedGates, canvas, addGateCallback) {
  paletteElement.innerHTML = '';
  allowedGates.forEach(type => {
    const def = GATE_TYPES[type];
    const el = document.createElement('div');
    el.className = 'palette-gate';
    el.draggable = true;
    el.dataset.type = type;
    el.innerHTML = `
      <div class="palette-icon">${def.svg}</div>
      <div class="palette-label">${type}</div>
      <div class="palette-plus">+</div>
    `;
    el.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', type);
    });
    el.addEventListener('click', () => {
      const rect = canvas.getBoundingClientRect();
      addGateCallback(type, 100, 100);
    });
    // Touch support for palette gates
    el.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      addGateCallback(type, 100, 100);
    }, { passive: false });
    paletteElement.appendChild(el);
  });
}

// ============ CANVAS RENDERING ============
export function renderCanvas(canvas, wireLayer, gates, wires, selectedGateId, connectingFrom, getPortCenter, drawWire) {
  // Clear existing gates
  canvas.querySelectorAll('.gate').forEach(g => g.remove());

  gates.forEach(gate => {
    const def = GATE_TYPES[gate.type];
    const el = document.createElement('div');
    el.className = `gate ${gate.type === 'INPUT' || gate.type === 'OUTPUT' ? 'block-' + gate.type.toLowerCase() : ''}`;
    if (selectedGateId === gate.id) el.classList.add('selected');
    el.dataset.id = gate.id;
    el.dataset.type = gate.type;
    el.style.left = gate.x + 'px';
    el.style.top = gate.y + 'px';

    let bodyContent = '';
    if (gate.type === 'INPUT') {
      bodyContent = `
        <div class="gate-label">INPUT ${String.fromCharCode(64 + gates.filter(g=>g.type==='INPUT').indexOf(gate) + 1)}</div>
        <div class="input-toggle ${gate.state ? 'on' : ''}" onclick="event.stopPropagation(); toggleInput(${gate.id})">
          <div class="toggle-knob">${gate.state ? '1' : '0'}</div>
        </div>
      `;
    } else if (gate.type === 'OUTPUT') {
      bodyContent = `
        <div class="gate-label">OUTPUT</div>
        <div class="output-bulb">
          <svg viewBox="0 0 40 40">
            <circle cx="20" cy="18" r="14" fill="${gate.output ? '#fef08a' : '#eee'}" stroke="#333" stroke-width="2"/>
            <path d="M14 32 L26 32 M16 35 L24 35" stroke="#333" stroke-width="2"/>
          </svg>
        </div>
        <div class="output-status">${gate.output ? 'ON - 1' : 'OFF - 0'}</div>
      `;
    } else {
      bodyContent = `
        <div class="gate-label">${def.label}</div>
        <div class="gate-body">${def.svg}</div>
      `;
    }

    el.innerHTML = bodyContent;

    // Add ports
    const portsWrap = document.createElement('div');
    portsWrap.className = 'gate-ports';

    // Input ports
    if (gate.type !== 'INPUT') {
      const numInputs = def.inputs;
      for(let i=0; i<numInputs; i++) {
        const port = document.createElement('div');
        port.className = 'port input';
        const connected = wires.find(w => w.toGate === gate.id && w.toIndex === i);
        const source = connected ? gates.find(g => g.id === connected.fromGate) : null;
        const val = source ? source.output : gate.inputs[i];
        port.classList.toggle('active', !!val);

        // Position inputs
        const top = (numInputs === 1) ? 50 : (25 + (i * 50));
        port.style.top = top + '%';
        port.style.transform = 'translateY(-50%)';

        portsWrap.appendChild(port);
      }
    }

    // Output port
    if (gate.type !== 'OUTPUT') {
      const port = document.createElement('div');
      port.className = 'port output';
      if (gate.output) port.classList.add('active');
      portsWrap.appendChild(port);
    }

    el.appendChild(portsWrap);
    canvas.appendChild(el);
  });
}

// Update only port active states (used for real-time updates during drag)
export function updatePortStates(canvas, gates, wires) {
  gates.forEach(gate => {
    const def = GATE_TYPES[gate.type];
    const gateEl = canvas.querySelector(`.gate[data-id="${gate.id}"]`);
    if (!gateEl) return;

    // Update input ports
    if (gate.type !== 'INPUT') {
      const numInputs = def.inputs;
      const inputPorts = gateEl.querySelectorAll('.port.input');
      for(let i = 0; i < numInputs && i < inputPorts.length; i++) {
        const port = inputPorts[i];
        const connected = wires.find(w => w.toGate === gate.id && w.toIndex === i);
        const source = connected ? gates.find(g => g.id === connected.fromGate) : null;
        const val = source ? source.output : gate.inputs[i];
        port.classList.toggle('active', !!val);
      }
    }

    // Update output port
    if (gate.type !== 'OUTPUT') {
      const port = gateEl.querySelector('.port.output');
      if (port) {
        port.classList.toggle('active', !!gate.output);
      }
    }
  });
}

// Attach port event listeners
function attachPortListeners(canvas, gates, wires, connectingFrom, getPortCenter, drawWire) {
  // Input ports
  canvas.querySelectorAll('.port.input').forEach(port => {
    const gateEl = port.closest('.gate');
    const gateId = parseInt(gateEl.dataset.id);
    const ports = Array.from(gateEl.querySelectorAll('.port.input'));
    const toIndex = ports.indexOf(port);

    // Mouse event for desktop
    port.addEventListener('mouseup', (e) => {
      if (connectingFrom) {
        completeConnection(gateId, toIndex, gates, wires, getPortCenter, drawWire);
        e.stopPropagation();
      }
    });
    // Touch event for mobile - tap to complete connection
    port.addEventListener('touchend', (e) => {
      if (connectingFrom) {
        completeConnection(gateId, toIndex, gates, wires, getPortCenter, drawWire);
        e.stopPropagation();
        e.preventDefault();
      }
    }, { passive: false });
  });

  // Output ports
  canvas.querySelectorAll('.port.output').forEach(port => {
    const gateEl = port.closest('.gate');
    const gateId = parseInt(gateEl.dataset.id);

    // Mouse event for desktop
    port.addEventListener('mousedown', (e) => {
      e.stopPropagation();
      startConnection(gateId);
    });
    // Touch event for mobile - tap to start connection
    port.addEventListener('touchstart', (e) => {
      e.stopPropagation();
      e.preventDefault();
      startConnection(gateId);
    }, { passive: false });
  });
}

// Attach gate drag listeners
function attachGateDragListeners(canvas, gates) {
  canvas.querySelectorAll('.gate').forEach(el => {
    // Dragging - only on the gate body, not ports (mouse)
    el.addEventListener('mousedown', (e) => {
      if (e.target.classList.contains('port') || e.target.classList.contains('input-toggle')) return;
      draggingGateId = parseInt(el.dataset.id);
      canvas.querySelectorAll('.gate').forEach(g => g.classList.remove('selected'));
      el.classList.add('selected');
      selectedGateId = draggingGateId;
      renderInspector(); // This will be overridden by the level-specific implementation
      const gateRect = el.getBoundingClientRect();
      dragOffset = { x: e.clientX - gateRect.left, y: e.clientY - gateRect.top };
      e.preventDefault();
    });

    // Touch drag support
    el.addEventListener('touchstart', (e) => {
      if (e.target.classList.contains('port') || e.target.classList.contains('input-toggle')) return;
      draggingGateId = parseInt(el.dataset.id);
      canvas.querySelectorAll('.gate').forEach(g => g.classList.remove('selected'));
      el.classList.add('selected');
      selectedGateId = draggingGateId;
      renderInspector(); // This will be overridden by the level-specific implementation
      const gateRect = el.getBoundingClientRect();
      const touch = e.touches[0];
      dragOffset = { x: touch.clientX - gateRect.left, y: touch.clientY - gateRect.top };
      e.preventDefault();
    }, { passive: false });
  });
}

// These will be set by the level-specific implementation
let draggingGateId = null;
let dragOffset = { x: 0, y: 0 };
let selectedGateId = null;
let connectingFrom = null;
let startConnection = () => {};
let completeConnection = () => {};

// ============ WIRE RENDERING ============
export function updateWires(wireLayer, canvas, gates, wires, connectingFrom, getPortCenter, drawWire, e) {
  wireLayer.innerHTML = '';

  wires.forEach(wire => {
    const from = gates.find(g => g.id === wire.fromGate);
    const to = gates.find(g => g.id === wire.toGate);
    if (!from || !to) return;

    const fromCenter = getPortCenter(from, 0, true);
    const toCenter = getPortCenter(to, wire.toIndex, false);

    drawWire(wireLayer, fromCenter.x, fromCenter.y, toCenter.x, toCenter.y, from.output, false, wire.id);
  });

  // Temporary wire while connecting
  if (connectingFrom && e) {
    const from = gates.find(g => g.id === connectingFrom);
    const fromCenter = getPortCenter(from, null, true);
    const rect = canvas ? canvas.getBoundingClientRect() : document.getElementById('canvas').getBoundingClientRect();
    const endX = e.clientX - rect.left;
    const endY = e.clientY - rect.top;
    drawWire(wireLayer, fromCenter.x, fromCenter.y, endX, endY, from.output, true);
  }
}

export function drawWire(wireLayer, x1, y1, x2, y2, active, isTemp = false, wireId = null) {
  const cp1x = x1 + (x2 - x1) * 0.5;
  const cp2x = x1 + (x2 - x1) * 0.5;
  const pathData = `M ${x1} ${y1} C ${cp1x} ${y1}, ${cp2x} ${y2}, ${x2} ${y2}`;

  // Visible wire path
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', pathData);
  path.className.baseVal = `wire-path ${active ? 'active' : ''} ${isTemp ? 'temp' : ''}`;
  if (isTemp) path.style.strokeDasharray = "5,5";

  // Invisible hit area for double-click (wider stroke)
  if (!isTemp && wireId !== null) {
    const hitPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    hitPath.setAttribute('d', pathData);
    hitPath.className.baseVal = 'wire-hit-area';
    hitPath.style.stroke = 'transparent';
    hitPath.style.strokeWidth = '16';
    hitPath.style.fill = 'none';
    hitPath.style.pointerEvents = 'stroke';
    hitPath.dataset.wireId = wireId;
    hitPath.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      removeWire(wireId);
    });
    wireLayer.appendChild(hitPath);
  }

  wireLayer.appendChild(path);

  // Value label
  if (!isTemp) {
    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('x', (x1 + x2) / 2);
    text.setAttribute('y', (y1 + y2) / 2);
    text.setAttribute('text-anchor', 'middle');
    text.className.baseVal = 'wire-label';
    text.textContent = active ? '1' : '0';
    wireLayer.appendChild(text);
  }

  // Double-click to remove wire
  if (!isTemp && wireId !== null) {
    path.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      removeWire(wireId);
    });
  }
}

// This will be set by the level-specific implementation
let removeWire = () => {};

export function setRemoveWire(fn) {
  removeWire = fn;
}

// ============ INSPECTOR RENDERING ============
export function renderInspector(inspectorInfo, truthTableContainer, selectedGateId, gates, wires) {
  if (!selectedGateId) {
    inspectorInfo.innerHTML = `
      <div class="panel-header">Select a block</div>
      <div class="panel-desc">Click on any gate or block to see how it works internally.</div>
    `;
    truthTableContainer.style.display = 'none';
    return;
  }

  const gate = gates.find(g => g.id === selectedGateId);
  const def = GATE_TYPES[gate.type];

  inspectorInfo.innerHTML = `
    <div class="gate-info-badge" style="background: var(--gate-${gate.type.toLowerCase()}, #eee)">${gate.type} GATE</div>
    <div class="panel-header">Better together.</div>
    <div class="panel-desc">${def.desc}</div>
  `;

  if (gate.type !== 'INPUT' && gate.type !== 'OUTPUT') {
    truthTableContainer.style.display = 'block';
    renderTruthTable(gate, wires, gates);
  } else {
    // Show remove button for INPUT/OUTPUT blocks too
    truthTableContainer.style.display = 'block';
    document.querySelector('#truth-table thead').innerHTML = '';
    document.querySelector('#truth-table tbody').innerHTML = '';
  }
}

function renderTruthTable(gate, wires, gates) {
  const def = GATE_TYPES[gate.type];
  const numInputs = def.inputs;
  const rows = 1 << numInputs;

  // Header
  let html = '<tr>';
  for (let i = 0; i < numInputs; i++) html += `<th>${String.fromCharCode(65 + i)}</th>`;
  html += '<th>OUT</th></tr>';
  document.querySelector('#truth-table thead').innerHTML = html;

  // Current live inputs for highlighting
  const liveInputs = gate.inputs.map((_, i) => {
    const wire = wires.find(w => w.toGate === gate.id && w.toIndex === i);
    if (wire) {
      const source = gates.find(g => g.id === wire.fromGate);
      return source ? (source.output ? 1 : 0) : 0;
    }
    return 0;
  });

  // Body
  let bodyHtml = '';
  for (let r = 0; r < rows; r++) {
    const inputs = [];
    let isRowActive = true;
    for (let i = 0; i < numInputs; i++) {
      const val = (r >> (numInputs - 1 - i)) & 1;
      inputs.push(val);
      if (val !== liveInputs[i]) isRowActive = false;
    }

    const out = def.compute(...inputs.map(Boolean)) ? 1 : 0;

    bodyHtml += `<tr class="${isRowActive ? 'active' : ''}">`;
    inputs.forEach(v => bodyHtml += `<td>${v}</td>`);
    bodyHtml += `<td>${out}</td></tr>`;
  }
  document.querySelector('#truth-table tbody').innerHTML = bodyHtml;
}

// ============ PORT CENTER CALCULATION ============
export function getPortCenter(gate, toIndex, isOutput) {
  const canvas = document.getElementById('canvas');
  const gateEl = canvas.querySelector(`.gate[data-id="${gate.id}"]`);
  if (!gateEl) return { x: gate.x, y: gate.y };

  const gateRect = gateEl.getBoundingClientRect();

  if (isOutput) {
    // Output port: right edge, vertically centered
    const x = gate.x + gateRect.width + 1;
    const y = gate.y + gateRect.height / 2;
    return { x, y };
  } else {
    // Input port: left edge, at percentage based on index
    const x = gate.x - 1;

    // Calculate vertical position based on CSS logic
    const numInputs = GATE_TYPES[gate.type].inputs;
    let percentage;
    if (numInputs === 1) {
      percentage = 0.5;
    } else {
      // For 2 inputs: 25% and 75% (indices 0 and 1)
      percentage = 0.25 + (toIndex * 0.5);
    }
    const y = gate.y + gateRect.height * percentage;
    return { x, y };
  }
}