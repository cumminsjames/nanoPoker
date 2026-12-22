// Decides which chips move. Given the chips in each spot and how many each spot
// should hold, it moves as few as possible, taking them from the top of a stack.

export function moveChips(spots, target) {
  const next = {};
  const moving = [];
  for (const [spot, ids] of Object.entries(spots)) {
    next[spot] = ids.slice(0, target[spot]);
    moving.push(...ids.slice(target[spot]));
  }
  for (const spot of Object.keys(next)) {
    next[spot].push(...moving.splice(0, target[spot] - next[spot].length));
  }
  return next;
}
