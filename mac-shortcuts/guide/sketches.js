// Pictures for window keys that have no fixed place. Paths are on a 48 by 18 screen
const SKETCHES = {
  grid: '<path d="M12 0V18M24 0V18M36 0V18M0 9H48"/>',
  shrink: '<rect x="18" y="4" width="12" height="10"/><path d="M4 9H13M10 5.5 13.5 9 10 12.5M44 9H35M38 5.5 34.5 9 38 12.5"/>',
  grow: '<rect x="18" y="4" width="12" height="10"/><path d="M14 9H5M8 5.5 4.5 9 8 12.5M34 9H43M40 5.5 43.5 9 40 12.5"/>',
  previous: '<rect x="6" y="3" width="14" height="12"/><path d="M42 9H26M30 5 26 9 30 13"/>',
  next: '<rect x="28" y="3" width="14" height="12"/><path d="M6 9H22M18 5 22 9 18 13"/>',
  undo: '<path d="M17 6.5H28A4 4 0 0 1 28 14.5H20M20.5 3 17 6.5 20.5 10"/>',
};
