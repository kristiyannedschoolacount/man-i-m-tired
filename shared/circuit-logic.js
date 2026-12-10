// ============ CIRCUIT LOGIC ============
// Shared circuit simulation logic used across all levels and playground

import { GATE_TYPES } from './gate-types.js';

export class CircuitSimulator {
  constructor() {
    this.gates = [];
    this.wires = [];
    this.nextGateId = 1;
    this.nextWireId = 1;
  }

  // Add a gate to the circuit
  addGate(type, x, y) {
    const def = GATE_TYPES[type];
    const gate = {
      id: this.nextGateId++,
      type,
      x,
      y,
      inputs: Array(def.inputs).fill(false),
      output: false,
      state: false // For input nodes
    };
    this.gates.push(gate);
    return gate;
  }

  // Remove a gate and its connected wires
  removeGate(id) {
    this.gates = this.gates.filter(g => g.id !== id);
    this.wires = this.wires.filter(w => w.fromGate !== id && w.toGate !== id);
  }

  // Connect two gates with a wire
  connect(fromGateId, toGateId, toIndex) {
    // Remove existing wire to this input
    this.wires = this.wires.filter(w => !(w.toGate === toGateId && w.toIndex === toIndex));

    this.wires.push({
      id: this.nextWireId++,
      fromGate: fromGateId,
      fromPort: 'out',
      toGate: toGateId,
      toPort: 'in',
      toIndex: toIndex
    });
  }

  // Remove a wire
  removeWire(wireId) {
    this.wires = this.wires.filter(w => w.id !== wireId);
  }

  // Compute the logic for all gates
  computeLogic() {
    let changed = true;
    let iterations = 0;
    while (changed && iterations < 50) {
      changed = false;
      iterations++;
      this.gates.forEach(gate => {
        const def = GATE_TYPES[gate.type];
        let inputs;

        if (gate.type === 'INPUT') {
          inputs = [gate.state];
        } else {
          inputs = gate.inputs.map((_, i) => {
            const wire = this.wires.find(w => w.toGate === gate.id && w.toIndex === i);
            if (wire) {
              const source = this.gates.find(g => g.id === wire.fromGate);
              return source ? source.output : false;
            }
            return gate.inputs[i];
          });
        }

        const newOutput = gate.type === 'INPUT' ? gate.state : def.compute(...inputs.map(Boolean));
        if (newOutput !== gate.output) {
          gate.output = newOutput;
          changed = true;
        }
      });
    }
  }

  // Get all gates
  getGates() {
    return this.gates;
  }

  // Get all wires
  getWires() {
    return this.wires;
  }

  // Find a gate by ID
  findGate(id) {
    return this.gates.find(g => g.id === id);
  }

  // Find wires connected to a gate
  findWiresToGate(gateId, toIndex) {
    return this.wires.filter(w => w.toGate === gateId && w.toIndex === toIndex);
  }

  // Find wire from a gate
  findWiresFromGate(gateId) {
    return this.wires.filter(w => w.fromGate === gateId);
  }

  // Reset the circuit
  reset() {
    this.gates = [];
    this.wires = [];
    this.nextGateId = 1;
    this.nextWireId = 1;
  }

  // Get circuit state for saving/loading
  getState() {
    return {
      gates: this.gates.map(g => ({
        id: g.id,
        type: g.type,
        x: g.x,
        y: g.y,
        state: g.state
      })),
      wires: this.wires.map(w => ({
        id: w.id,
        fromGate: w.fromGate,
        toGate: w.toGate,
        toIndex: w.toIndex
      })),
      nextGateId: this.nextGateId,
      nextWireId: this.nextWireId
    };
  }

  // Load circuit state
  loadState(state) {
    this.gates = state.gates || [];
    this.wires = state.wires || [];
    this.nextGateId = state.nextGateId || 1;
    this.nextWireId = state.nextWireId || 1;
  }

  // Test a truth table against expected values
  testTruthTable(expectedTruthTable) {
    const inputGates = this.gates.filter(g => g.type === 'INPUT');
    const outputGate = this.gates.find(g => g.type === 'OUTPUT');

    if (!outputGate || inputGates.length < expectedTruthTable[0].inputs.length) {
      return { success: false, message: 'Need at least 2 input blocks and 1 output block!' };
    }

    // Save original states
    const originalStates = inputGates.map(g => g.state);

    for (const testCase of expectedTruthTable) {
      // Set input states
      testCase.inputs.forEach((val, i) => {
        if (inputGates[i]) inputGates[i].state = Boolean(val);
      });

      // Recompute
      this.computeLogic();

      // Check output
      if (outputGate.output !== Boolean(testCase.output)) {
        // Restore original states
        inputGates.forEach((g, i) => g.state = originalStates[i]);
        this.computeLogic();
        return { success: false, message: 'Not quite right. Check your wiring and try again.' };
      }
    }

    // Restore original states
    inputGates.forEach((g, i) => g.state = originalStates[i]);
    this.computeLogic();

    return { success: true, message: 'Circuit works perfectly!' };
  }
}