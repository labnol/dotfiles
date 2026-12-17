// Pictures for window keys that have no fixed place. Paths are on a 48 by 16 screen
const SKETCHES = {
  grid: '<path d="M12 0V16M24 0V16M36 0V16M0 8H48"/>',
  shrink: '<rect x="18" y="3" width="12" height="10"/><path d="M4 8H13M10 4.5 13.5 8 10 11.5M44 8H35M38 4.5 34.5 8 38 11.5"/>',
  grow: '<rect x="18" y="3" width="12" height="10"/><path d="M14 8H5M8 4.5 4.5 8 8 11.5M34 8H43M40 4.5 43.5 8 40 11.5"/>',
  previous: '<rect x="6" y="2" width="14" height="12"/><path d="M42 8H26M30 4 26 8 30 12"/>',
  next: '<rect x="28" y="2" width="14" height="12"/><path d="M6 8H22M18 4 22 8 18 12"/>',
  undo: '<path d="M17 5.5H28A4 4 0 0 1 28 13.5H20M20.5 2 17 5.5 20.5 9"/>',
};
