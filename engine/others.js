// What happened, the last time, in one of the other games. Games may look at each other's saves, but never change them.
export const lastEnding = (key, list) => { try { const d = JSON.parse(localStorage.getItem(key)) || {}, e = Array.isArray(d[list]) ? d[list] : []; return e.includes(d.last) ? d.last : e.at(-1) || 'none'; } catch { return 'none'; } };
export const serveLast = () => lastEnding('one-court-one-life-3', 'endings'), dartLast = () => lastEnding('one-dart-one-life-1', 'ends');
export const bladeLast = () => lastEnding('one-blade-one-life-1', 'ends');
