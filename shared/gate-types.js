// ============ GATE DEFINITIONS ============
// Shared gate type definitions used across all levels and playground

export const GATE_TYPES = {
  AND: {
    label: 'AND GATE',
    desc: 'Teamwork makes the signal work. Both inputs must be on to turn the output on.',
    inputs: 2,
    compute: (a, b) => a && b,
    svg: `<svg viewBox="0 0 100 70" xmlns="http://www.w3.org/2000/svg">
      <path d="M20 10 L20 60 L50 60 Q80 35 50 10 Z" stroke="currentColor" stroke-width="2.5" fill="none"/>
    </svg>`
  },
  OR: {
    label: 'OR GATE',
    desc: 'Either this or that. If at least one input is on, the output shines bright.',
    inputs: 2,
    compute: (a, b) => a || b,
    svg: `<svg viewBox="0 0 100 70" xmlns="http://www.w3.org/2000/svg">
      <path d="M20 10 Q35 35 20 60 Q55 60 80 35 Q55 10 20 10" stroke="currentColor" stroke-width="2.5" fill="none"/>
    </svg>`
  },
  NOT: {
    label: 'NOT GATE',
    desc: 'The contrarian. It flips the signal: on becomes off, and off becomes on.',
    inputs: 1,
    compute: (a) => !a,
    svg: `<svg viewBox="0 0 80 50" xmlns="http://www.w3.org/2000/svg">
      <path d="M20 10 L60 25 L20 40 Z" stroke="currentColor" stroke-width="2.5" fill="none"/>
      <circle cx="65" cy="25" r="4" stroke="currentColor" stroke-width="2.5" fill="var(--gate-svg-fill, white)"/>
    </svg>`
  },
  XOR: {
    label: 'XOR GATE',
    desc: 'Exclusively one. Only on if exactly one input is on, but not both.',
    inputs: 2,
    compute: (a, b) => a !== b,
    svg: `<svg viewBox="0 0 100 70" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 10 Q27 35 12 60" stroke="currentColor" stroke-width="2.5" fill="none"/>
      <path d="M20 10 Q35 35 20 60 Q55 60 80 35 Q55 10 20 10" stroke="currentColor" stroke-width="2.5" fill="none"/>
    </svg>`
  },
  NAND: {
    label: 'NAND GATE',
    desc: 'The inverted AND. Only off when both inputs are on. Otherwise, it stays on.',
    inputs: 2,
    compute: (a, b) => !(a && b),
    svg: `<svg viewBox="0 0 100 70" xmlns="http://www.w3.org/2000/svg">
      <path d="M20 10 L20 60 L50 60 Q80 35 50 10 Z" stroke="currentColor" stroke-width="2.5" fill="none"/>
      <circle cx="78" cy="35" r="4" stroke="currentColor" stroke-width="2.5" fill="var(--gate-svg-fill, white)"/>
    </svg>`
  },
  NOR: {
    label: 'NOR GATE',
    desc: 'The inverted OR. Only on when both inputs are off. A very picky gate.',
    inputs: 2,
    compute: (a, b) => !(a || b),
    svg: `<svg viewBox="0 0 100 70" xmlns="http://www.w3.org/2000/svg">
      <path d="M20 10 Q35 35 20 60 Q55 60 80 35 Q55 10 20 10" stroke="currentColor" stroke-width="2.5" fill="none"/>
      <circle cx="85" cy="35" r="4" stroke="currentColor" stroke-width="2.5" fill="var(--gate-svg-fill, white)"/>
    </svg>`
  },
  INPUT: {
    label: 'INPUT',
    desc: 'The source of your signal. Click to toggle between 0 and 1.',
    inputs: 0,
    compute: (v) => v,
    isIO: true
  },
  OUTPUT: {
    label: 'OUTPUT',
    desc: 'The light at the end of the tunnel. It shows you the final result.',
    inputs: 1,
    compute: (a) => a,
    isIO: true
  }
};

export const ALL_GATE_TYPES = ['AND', 'OR', 'NOT', 'XOR', 'NAND', 'NOR'];

export const GATE_COLORS = {
  AND: '--gate-and',
  OR: '--gate-or',
  NOT: '--gate-not',
  XOR: '--gate-xor',
  NAND: '--gate-nand',
  NOR: '--gate-nor',
  INPUT: '--gate-io',
  OUTPUT: '--gate-io'
};