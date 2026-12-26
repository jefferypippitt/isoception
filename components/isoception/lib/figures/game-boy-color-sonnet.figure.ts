// Nintendo Game Boy Color, closed, lying on its back. x: left to right across the face. y: top edge to bottom edge. z: thickness.
// Overall size and screen: Nintendo UK. Where things sit on the face: measured from a straight-on front photo
// (Wikimedia Commons, Evan-Amos), turned upright and scaled by the 133 mm height (about 6.1 px per mm).
import { defineFigure, type Fact, type Mark, type Part } from '../define-figure';

const NINTENDO = 'https://www.nintendo.com/en-gb/Hardware/Nintendo-History/Game-Boy-Color/Game-Boy-Color-627137.html';
const PHOTO = 'https://commons.wikimedia.org/wiki/File:Nintendo-Game-Boy-Color-FL.png';
const official = (value: number, name: string): Fact => ({ value, name, status: 'official', source: NINTENDO });
const measured = (value: number, name: string, why = 'measured on a straight-on front photo, scaled by the 133 mm height'): Fact => ({ value, name, status: 'estimated', why, source: PHOTO });

const W = 75, H = 133, T = 27;
/** The screen, centred across the face. */
const SW = 44, SH = 39, SX = (W - SW) / 2, SY = 13.3;
/** The dark lens around it. */
const LX = 5.5, LY = 5.5, LW = 64, LH = 62;
/** The cross pad: its middle, how far it spans and how wide an arm is. */
const CX = 14.8, CY = 88.3, SPAN = 17.6, ARM = 6.5;
const BTN = 9.2, A: [number, number] = [62.1, 88.7], B: [number, number] = [48.5, 92.4];
const SEL: [number, number] = [30.4, 111.2], START: [number, number] = [41.2, 111.2];
/** The speaker: its middle and radius. */
const PX = 58, PY = 117.4, PR = 10.8;

// The speaker's holes, in mm from the top left of its own disc.
const holes: Mark[] = [];
for (let row = -3; row <= 3; row++) for (let col = -3; col <= 3; col++) {
  const x = col * 2.5 + (row % 2 ? 1.25 : 0), y = row * 2.3;
  if (Math.hypot(x, y) <= 7.8) holes.push({ type: 'dot', at: [PR + x, PR + y], r: 0.65, color: 'hole' });
}

const arrow = (d: string): Mark => ({ type: 'path', d, color: 'edge', outline: true });

// The cross pad is one outline, so no joins show. It looks raised because copies are stacked, each a step back along x and y,
// which on a top face is straight up the drawing.
const R = SPAN / 2, h = ARM / 2;
const cross = (up: number) => `M ${R - h - up} ${-up} h ${ARM} v ${R - h} h ${R - h} v ${ARM} h ${h - R} v ${R - h} h ${-ARM} v ${h - R} h ${h - R} v ${-ARM} h ${R - h} z`;
const RISE = 1.6;
const pad: Mark[] = [
  ...[0, 0.4, 0.8, 1.2].flatMap((up): Mark[] => [{ type: 'path', d: cross(up), color: 'front' }, { type: 'path', d: cross(up), color: 'accent', outline: true }]),
  { type: 'path', d: cross(RISE), color: 'soft' }, { type: 'path', d: cross(RISE), color: 'accent', outline: true },
  arrow(`M ${R - RISE} ${1.1 - RISE} l 1.5 2.3 h -3 z`), arrow(`M ${R - RISE} ${SPAN - 1.1 - RISE} l 1.5 -2.3 h -3 z`),
  arrow(`M ${1.1 - RISE} ${R - RISE} l 2.3 -1.5 v 3 z`), arrow(`M ${SPAN - 1.1 - RISE} ${R - RISE} l -2.3 -1.5 v 3 z`),
  { type: 'dot', at: [R - RISE, R - RISE], r: 1.7, color: 'shade' },
];
const key = { tone: 'accent', line: 'strong' } as const;

export default defineFigure({
  name: 'Game Boy Color',
  label: 'Isometric drawing of a Nintendo Game Boy Color, with its screen, cross pad and A and B buttons',
  brief: { view: 'closed', labels: 'both', motion: 'loop', about: 'the controls and the face' },
  accent: ['#5EA500', '#9AE600'],
  loop: 8,
  facts: {
    width: official(W, 'Width'),
    height: official(H, 'Height'),
    thickness: official(T, 'Depth, front to back'),
    screenW: official(SW, 'Screen width'),
    screenH: official(SH, 'Screen height'),
    span: measured(SPAN, 'Cross pad, tip to tip'),
    button: measured(BTN, 'A and B button diameter'),
    speaker: measured(PR * 2, 'Speaker area diameter'),
    lensW: measured(LW, 'Screen lens width'),
    lensH: measured(LH, 'Screen lens height'),
  },
  parts: [
    { id: 'body', at: [0, 0, 0], size: [W, H, T], r: 8, line: 'strong', facts: { x: 'width', y: 'height', z: 'thickness' },
      top: [
        { type: 'frame', pad: 1.3, r: 7 },
        // the dish round the cross pad
        { type: 'path', d: `M ${CX - 11.6} ${CY} a 11.6 11.6 0 1 0 23.2 0 a 11.6 11.6 0 1 0 -23.2 0`, color: 'edge', outline: true },
        // the hollows round A, B, Select and Start
        ...[A, B].map(([x, y]): Mark => ({ type: 'path', d: `M ${x - 6} ${y} a 6 6 0 1 0 12 0 a 6 6 0 1 0 -12 0`, color: 'line', outline: true })),
        ...[SEL, START].map(([x, y]): Mark => ({ type: 'rect', at: [x - 5.3, y - 3], size: [10.6, 6], r: 3, outline: true, color: 'edge' })),
        { type: 'text', text: 'SELECT', at: [SEL[0], 118], fontSize: 2.5, anchor: 'middle', color: 'muted', fine: true },
        { type: 'text', text: 'START', at: [START[0], 118], fontSize: 2.5, anchor: 'middle', color: 'muted', fine: true },
        { type: 'text', text: 'COMM.', at: [21, 4.2], fontSize: 2.3, anchor: 'middle', color: 'muted', fine: true },
      ],
      // the bottom edge: only the seam between the two shell halves
      front: [{ type: 'line', points: [[8, 13.5], [W - 8, 13.5]], color: 'line' }],
      // the right edge: marks count from the near corner, so a place y sits at H - y
      side: [
        { type: 'line', points: [[8, 13.5], [H - 8, 13.5]], color: 'line' },
        { type: 'rect', at: [H - 45, 8], size: [16, 7], r: 1.2, color: 'shade' },
        ...[18, 20.5, 23, 25.5].map((y): Mark => ({ type: 'line', points: [[H - y, 5], [H - y, 12]], color: 'line' })),
      ] },

    // the dark lens round the screen. The real one bows a little along its lower edge; a rounded box can't, so it is straight
    { id: 'lens', of: 'screen', at: [LX, LY, T], size: [LW, LH, 0.4], r: 4, tone: 'ink', line: 'soft', facts: { x: 'lensW', y: 'lensH' },
      top: [
        { type: 'dot', at: [3.4, 18.6], r: 1, color: 'faint' },
        { type: 'dot', at: [3.4, 18.6], r: 1, color: 'accent', keys: [[0, {}], [0.7, {}], [0.76, { o: 0 }], [0.88, { o: 0 }], [0.94, {}], [1, {}]] },
        ...[5.4, 7, 8.6].map((x): Mark => ({ type: 'path', d: `M ${x} 17.6 q 1.1 1 0 2`, color: 'muted', outline: true })),
        { type: 'text', text: 'POWER', at: [5.4, 23], fontSize: 2.1, anchor: 'middle', color: 'muted', fine: true },
      ] },
    { id: 'screen', name: 'Screen', label: 'left', at: [SX, SY, T + 0.4], size: [SW, SH, 0.2], r: 0.6, line: 'strong', facts: { x: 'screenW', y: 'screenH' } },

    // Two slivers under the pad, hidden by it, so that its name and its size don't sit on each other:
    // the name points at the lower arm, and the size is read along the upper edge of the two side arms.
    { id: 'dpad', name: 'D-pad', label: 'left', at: [CX - h, CY + h, T], size: [ARM, R - h, 0.1], line: 'faint' },
    { id: 'dpad-span', of: 'dpad', at: [CX - R, CY - h, T], size: [SPAN, 0.2, 0.1], line: 'faint', facts: { x: 'span' } },
    { id: 'dpad-top', of: 'dpad', at: [CX - R, CY - R, T + 0.1], size: [SPAN, SPAN, 0.2], r: R, line: 'faint', top: pad },

    { id: 'b', of: 'a', at: [B[0] - BTN / 2, B[1] - BTN / 2, T], size: [BTN, BTN, 2.2], r: BTN / 2, ...key, facts: { x: 'button' },
      top: [{ type: 'text', text: 'B', at: [BTN / 2, BTN / 2 + 1.5], fontSize: 4.2, bold: true, anchor: 'middle', fine: true }] },
    { id: 'a', name: 'A and B', label: 'right', at: [A[0] - BTN / 2, A[1] - BTN / 2, T], size: [BTN, BTN, 2.2], r: BTN / 2, ...key, facts: { x: 'button' },
      top: [{ type: 'text', text: 'A', at: [BTN / 2, BTN / 2 + 1.5], fontSize: 4.2, bold: true, anchor: 'middle', fine: true }] },

    { id: 'select', name: 'Select and Start', label: false, at: [SEL[0] - 3.4, SEL[1] - 1.45, T], size: [6.8, 2.9, 1.4], r: 1.45, tone: 'ink' },
    { id: 'start', of: 'select', at: [START[0] - 3.4, START[1] - 1.45, T], size: [6.8, 2.9, 1.4], r: 1.45, tone: 'ink' },

    { id: 'speaker', name: 'Speaker', label: 'right', at: [PX - PR, PY - PR, T], size: [PR * 2, PR * 2, 0.3], r: PR, line: 'soft', facts: { x: 'speaker' }, top: holes },

    { id: 'switch', name: 'Power switch', label: 'right', through: true, at: [W - 0.6, 35, 14], size: [1, 6, 5], r: 0.4, tone: 'ink' },
  ],
  dims: [
    { part: 'body', axis: 'x', fact: 'width' },
    { part: 'body', axis: 'y', fact: 'height' },
    { part: 'body', axis: 'z', fact: 'thickness' },
    { part: 'screen', axis: 'x', fact: 'screenW', callout: 'right' },
    { part: 'dpad-span', axis: 'x', fact: 'span', callout: 'left' },
  ],
});
