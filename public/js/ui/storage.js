// Remembers settings and the match in progress. The game still works if the
// browser blocks storage.

const KEY = 'nanopoker';

export function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? {};
  } catch {
    return {};
  }
}

export function save(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Private browsing or storage full.
  }
}
