// Games to five, two clear, sudden at seven. Serve changes every two points. "Love" is still nothing.
const N = ['love', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen'];
export class Score {
  constructor(games = 3, to = 5, server = 0) { this.need = games; this.to = to; this.first = server; this.server = server; this.p = [0, 0]; this.games = [0, 0]; this.total = 0; this.winner = -1; }
  wins(a, b) { return (a >= this.to && a - b >= 2) || a >= this.to + 2; }
  add(w) {
    this.p[w]++; this.total++;
    if (this.wins(this.p[w], this.p[1 - w])) { this.games[w]++; this.last = [...this.p]; if (this.games[w] >= this.need) { this.winner = w; return 'match'; } this.p = [0, 0]; this.first = 1 - this.first; this.server = this.first; return 'game'; }
    const n = this.p[0] + this.p[1], tie = this.p[0] >= this.to - 1 && this.p[1] >= this.to - 1; this.server = tie ? (this.first + n) % 2 : (this.first + (n >> 1)) % 2; return 'point';
  }
  gamePoint() { for (const i of [0, 1]) if (this.wins(this.p[i] + 1, this.p[1 - i])) return i; return -1; }
  matchPoint() { const g = this.gamePoint(); return g >= 0 && this.games[g] === this.need - 1 ? g : -1; }
  call() { const a = this.p[this.server], b = this.p[1 - this.server]; return a === b ? N[a] + ' all' : N[a] + ' ' + N[b]; }
}
export { N };
