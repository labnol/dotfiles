const STORAGE_KEY = 'amit-studio-v1';

const Store = {
  stars: [],
  attempts: [],

  load() {
    try {
      Object.assign(this, JSON.parse(localStorage.getItem(STORAGE_KEY)));
    } catch {
      // Blocked or corrupt storage only loses practice history, so start empty
    }
  },

  save() {
    const { stars, attempts } = this;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ stars, attempts }));
    } catch {
      $('storage').textContent = 'Browser storage is unavailable. Stars and results last until you close this tab.';
    }
  },

  toggleStar(id) {
    this.stars = this.stars.includes(id) ? this.stars.filter((star) => star !== id) : [...this.stars, id];
    this.save();
  },

  lastAttempt(id) {
    return this.attempts.findLast((attempt) => attempt.id === id);
  },

  starred() {
    return BINDINGS.filter((row) => this.stars.includes(row.i));
  },

  misses() {
    return BINDINGS.filter((row) => this.lastAttempt(row.i)?.ok === false);
  },
};
