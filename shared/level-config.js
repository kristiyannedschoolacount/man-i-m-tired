// ============ LEVEL CONFIGURATIONS ============
// Configuration for each level - easily extensible

export const LEVEL_CONFIGS = {
  1: {
    title: 'Build an AND Circuit',
    description: 'Create a circuit that outputs 1 only when BOTH inputs are 1. Use the AND gate to combine two inputs.',
    allowedGates: ['AND'],
    expectedTruthTable: [
      { inputs: [0, 0], output: 0 },
      { inputs: [0, 1], output: 0 },
      { inputs: [1, 0], output: 0 },
      { inputs: [1, 1], output: 1 }
    ],
    requiredGates: { INPUT: 2, OUTPUT: 1, AND: 1 },
    nextLevel: 2,
    canvasName: 'Level 1',
    canvasSubtitle: 'Build an AND circuit',
    initialStatus: 'Build a circuit that outputs 1 only when BOTH inputs are 1'
  },
  2: {
    title: 'Build an OR Circuit',
    description: 'Create a circuit that outputs 1 when EITHER input is 1 (or both). Use the OR gate to combine two inputs.',
    allowedGates: ['OR'],
    expectedTruthTable: [
      { inputs: [0, 0], output: 0 },
      { inputs: [0, 1], output: 1 },
      { inputs: [1, 0], output: 1 },
      { inputs: [1, 1], output: 1 }
    ],
    requiredGates: { INPUT: 2, OUTPUT: 1, OR: 1 },
    nextLevel: 3,
    canvasName: 'Level 2',
    canvasSubtitle: 'Build an OR circuit',
    initialStatus: 'Build a circuit that outputs 1 when EITHER input is 1'
  },
  3: {
    title: 'Build a NOT Circuit',
    description: 'Create a circuit that inverts the input. When input is 0, output is 1. When input is 1, output is 0.',
    allowedGates: ['NOT'],
    expectedTruthTable: [
      { inputs: [0], output: 1 },
      { inputs: [1], output: 0 }
    ],
    requiredGates: { INPUT: 1, OUTPUT: 1, NOT: 1 },
    nextLevel: 4,
    canvasName: 'Level 3',
    canvasSubtitle: 'Build a NOT circuit',
    initialStatus: 'Build a circuit that inverts the input'
  },
  4: {
    title: 'Build an XOR Circuit',
    description: 'Create a circuit that outputs 1 when exactly ONE input is 1 (but not both). This is the exclusive OR.',
    allowedGates: ['XOR'],
    expectedTruthTable: [
      { inputs: [0, 0], output: 0 },
      { inputs: [0, 1], output: 1 },
      { inputs: [1, 0], output: 1 },
      { inputs: [1, 1], output: 0 }
    ],
    requiredGates: { INPUT: 2, OUTPUT: 1, XOR: 1 },
    nextLevel: 5,
    canvasName: 'Level 4',
    canvasSubtitle: 'Build an XOR circuit',
    initialStatus: 'Build a circuit that outputs 1 when EXACTLY ONE input is 1'
  },
  5: {
    title: 'Build a NAND Circuit',
    description: 'Create a circuit that outputs 0 only when BOTH inputs are 1. Otherwise it outputs 1. The inverted AND.',
    allowedGates: ['NAND'],
    expectedTruthTable: [
      { inputs: [0, 0], output: 1 },
      { inputs: [0, 1], output: 1 },
      { inputs: [1, 0], output: 1 },
      { inputs: [1, 1], output: 0 }
    ],
    requiredGates: { INPUT: 2, OUTPUT: 1, NAND: 1 },
    nextLevel: 6,
    canvasName: 'Level 5',
    canvasSubtitle: 'Build a NAND circuit',
    initialStatus: 'Build a circuit that outputs 0 only when BOTH inputs are 1'
  },
  6: {
    title: 'Build a NOR Circuit',
    description: 'Create a circuit that outputs 1 only when BOTH inputs are 0. Otherwise it outputs 0. The inverted OR.',
    allowedGates: ['NOR'],
    expectedTruthTable: [
      { inputs: [0, 0], output: 1 },
      { inputs: [0, 1], output: 0 },
      { inputs: [1, 0], output: 0 },
      { inputs: [1, 1], output: 0 }
    ],
    requiredGates: { INPUT: 2, OUTPUT: 1, NOR: 1 },
    nextLevel: 7,
    canvasName: 'Level 6',
    canvasSubtitle: 'Build a NOR circuit',
    initialStatus: 'Build a circuit that outputs 1 only when BOTH inputs are 0'
  },
  7: {
    title: 'Build an XOR from NANDs',
    description: 'Create an XOR gate using only NAND gates. This is a classic digital logic challenge!',
    allowedGates: ['NAND'],
    expectedTruthTable: [
      { inputs: [0, 0], output: 0 },
      { inputs: [0, 1], output: 1 },
      { inputs: [1, 0], output: 1 },
      { inputs: [1, 1], output: 0 }
    ],
    requiredGates: { INPUT: 2, OUTPUT: 1, NAND: 4 },
    nextLevel: 8,
    canvasName: 'Level 7',
    canvasSubtitle: 'Build XOR from NANDs only',
    initialStatus: 'Build XOR using only NAND gates (4 NANDs needed)'
  },
  8: {
    title: 'Build a NOR from NANDs',
    description: 'Create a NOR gate using only NAND gates. Prove that NAND alone is universal!',
    allowedGates: ['NAND'],
    expectedTruthTable: [
      { inputs: [0, 0], output: 1 },
      { inputs: [0, 1], output: 0 },
      { inputs: [1, 0], output: 0 },
      { inputs: [1, 1], output: 0 }
    ],
    requiredGates: { INPUT: 2, OUTPUT: 1, NAND: 3 },
    nextLevel: 9,
    canvasName: 'Level 8',
    canvasSubtitle: 'Build NOR from NANDs only',
    initialStatus: 'Build NOR using only NAND gates (3 NANDs needed)'
  },
  9: {
    title: 'Combine Gates - Half Adder',
    description: 'Build a half adder! It adds two bits together. SUM = XOR of inputs, CARRY = AND of inputs.',
    allowedGates: ['AND', 'OR', 'NOT', 'XOR', 'NAND', 'NOR'],
    expectedTruthTable: [
      { inputs: [0, 0], output: 0 },  // SUM output
      { inputs: [0, 1], output: 1 },
      { inputs: [1, 0], output: 1 },
      { inputs: [1, 1], output: 0 }
    ],
    // Half adder has 2 outputs (SUM and CARRY), test both
    expectedTruthTable2: [
      { inputs: [0, 0], output: 0 },  // CARRY output
      { inputs: [0, 1], output: 0 },
      { inputs: [1, 0], output: 0 },
      { inputs: [1, 1], output: 1 }
    ],
    requiredGates: { INPUT: 2, OUTPUT: 2 },
    initialSetup: { inputs: 2, outputs: 2 },
    nextLevel: 10,
    canvasName: 'Level 9',
    canvasSubtitle: 'Build a half adder',
    initialStatus: 'Build a half adder: SUM = XOR, CARRY = AND'
  },
  10: {
    title: 'Combine Gates - Full Adder',
    description: 'Build a full adder! It adds three bits (A, B, and carry-in). SUM = XOR of all three, CARRY = majority.',
    allowedGates: ['AND', 'OR', 'NOT', 'XOR', 'NAND', 'NOR'],
    expectedTruthTable: [
      { inputs: [0, 0, 0], output: 0 },
      { inputs: [0, 0, 1], output: 1 },
      { inputs: [0, 1, 0], output: 1 },
      { inputs: [0, 1, 1], output: 0 },
      { inputs: [1, 0, 0], output: 1 },
      { inputs: [1, 0, 1], output: 0 },
      { inputs: [1, 1, 0], output: 0 },
      { inputs: [1, 1, 1], output: 1 }
    ],
    expectedTruthTable2: [
      { inputs: [0, 0, 0], output: 0 },
      { inputs: [0, 0, 1], output: 0 },
      { inputs: [0, 1, 0], output: 0 },
      { inputs: [0, 1, 1], output: 1 },
      { inputs: [1, 0, 0], output: 0 },
      { inputs: [1, 0, 1], output: 1 },
      { inputs: [1, 1, 0], output: 1 },
      { inputs: [1, 1, 1], output: 1 }
    ],
    requiredGates: { INPUT: 3, OUTPUT: 2 },
    initialSetup: { inputs: 3, outputs: 2 },
    nextLevel: null,
    canvasName: 'Level 10',
    canvasSubtitle: 'Build a full adder',
    initialStatus: 'Build a full adder: 3 inputs (A,B,Cin), 2 outputs (Sum, Cout). Sum = A XOR B XOR Cin, Cout = (A AND B) OR (Cin AND (A XOR B))'
  }
};

export const PLAYGROUND_CONFIG = {
  allowedGates: ['AND', 'OR', 'NOT', 'XOR', 'NAND', 'NOR'],
  canvasName: 'Canvas 01',
  canvasSubtitle: 'A place for bright ideas',
  initialStatus: 'Your first circuit is ready. Try adding some gates.'
};