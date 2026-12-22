// Real tennis scoring, one short set: first to `toWin` games.
const NAMES = ['0', '15', '30', '40'];
const CALLS = ['love', 'fifteen', 'thirty', 'forty'];

export class Score {
  constructor(toWin = 3, server = 0) {
    this.toWin = toWin; this.server = server;
    this.points = [0, 0]; this.games = [0, 0]; this.total = 0; this.winner = -1;
  }
  get court() { return (this.points[0] + this.points[1]) % 2 === 0 ? 1 : -1; } // 1 deuce, -1 advantage
  wouldWin(i) { // does winning the next point win the game for i?
    const a = this.points[i], b = this.points[1 - i];
    return a >= 3 && a - b >= 1;
  }
  matchPoint() { // who, if anyone, is one point from the match
    for (const i of [0, 1]) if (this.games[i] === this.toWin - 1 && this.wouldWin(i)) return i;
    return -1;
  }
  add(i) {
    this.total++;
    if (this.wouldWin(i)) {
      this.points = [0, 0]; this.games[i]++; this.server = 1 - this.server;
      if (this.games[i] >= this.toWin) { this.winner = i; return 'match'; }
      return 'game';
    }
    this.points[i]++;
    if (this.points[0] > 3 && this.points[0] === this.points[1]) this.points = [3, 3];
    return 'point';
  }
  text(i) {
    const a = this.points[i], b = this.points[1 - i];
    if (a >= 3 && b >= 3) return a > b ? 'Ad' : (a < b ? '\u2013' : '40');
    return NAMES[Math.min(3, a)];
  }
  // What the umpire says, server's score first. Words exist in the voice synthesiser.
  call() {
    const s = this.server, a = this.points[s], b = this.points[1 - s];
    if (a >= 3 && b >= 3) return a === b ? 'deuce' : (a > b ? 'advantage server' : 'advantage receiver');
    if (a === b) return CALLS[a] + ' all';
    return CALLS[a] + ' ' + CALLS[b];
  }
}
