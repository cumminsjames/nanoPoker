// Where everything sits, in table units measured from the middle of the table.
// Cards are placed by their centre, stacks by their bottom left corner.

const WIDE = {
  size: [950, 716],
  cardWidth: 220,
  chipScale: 1,
  perStack: 5,
  cards: { you: [0, 192, 1], bot: [0, -234, 0.727], deck: [-288, -40, 0.47] },
  chips: { you: [-390, 266], bot: [112, -240], pot: [-30, -20], botBet: [54, -44], youBet: [-114, 4] },
  counts: { you: [-390, 272], bot: [112, -234] },
  turnChip: { you: [130, 82], bot: [108, -192] },
};

const TALL = {
  size: [390, 604],
  cardWidth: 196,
  chipScale: 0.78,
  perStack: 10,
  cards: { you: [49, 154, 1], bot: [0, -207, 0.612], deck: [-139, -53, 0.32] },
  chips: { you: [-167, 257], bot: [81, -187], pot: [-23, -33], botBet: [37, -51], youBet: [-83, -15] },
  counts: { you: [-167, 263], bot: [81, -181] },
  turnChip: { you: [-165, 29], bot: [73, -145] },
};

const HEADER = 64;
const MARGIN = 12;
const TALL_ACTIONS = 90;

export function layoutFor(width, height) {
  const tall = width < height * 0.9;
  const spec = tall ? TALL : WIDE;
  const room = height - HEADER - (tall ? TALL_ACTIONS : MARGIN);
  const scale = Math.min(width / spec.size[0], room / spec.size[1]);
  return {
    ...spec,
    tall,
    scale,
    x: width / 2,
    y: HEADER + room / 2,
    // Far enough up or down for a folded card to be completely off the screen.
    away: height / scale + spec.cardWidth * 1.5,
  };
}
