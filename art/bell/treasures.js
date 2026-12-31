// Every treasure is a die. Whoever carries it rolls these six sides, and whatever lands, happens.
const O = '#1a1026', N = n => ['loud', n], H = n => ['hush', n], T = n => ['teeth', n], S = n => ['shine', n], X = ['slip'], _ = ['blank'], L = ['note', 1];
const LIST = [
  ['button', 'BUTTON', 16, 'white', 'boring, so it is safe', [_, _, _, _, _, X]],
  ['sock', 'SOCK', 20, 'white', 'soft and quiet', [H(1), H(1), _, _, _, _]],
  ['marble', 'MARBLE', 50, 'green', 'rolls out of your paws', [S(12), X, X, _, _, _]],
  ['battery', 'BATTERY', 60, 'green', 'gives you a bite', [T(1), T(1), N(2), _, _, _]],
  ['key', 'KEY', 74, 'blue', 'opens things, jingles', [T(3), T(2), N(1), N(2), _, _]],
  ['clock', 'ALARM CLOCK', 104, 'blue', 'one side RINGS', [N(1), N(1), H(2), _, _, ['ring', 5]]],
  ['teeth', 'FALSE TEETH', 136, 'purple', 'bite well, never shut up', [T(3), T(2), N(1), N(2), N(3), _]],
  ['jack', 'JACK-IN-THE-BOX', 146, 'purple', 'nothing, nothing… BOING', [_, _, _, _, _, ['ring', 6]]],
  ['ring', 'DIAMOND RING', 150, 'purple', 'shines: worth more', [S(25), S(25), _, _, _, X]],
  ['music', 'MUSIC BOX', 168, 'purple', 'loud, or a lullaby', [N(1), N(3), N(3), L, L, _]],
  ['watch', 'GOLD WATCH', 290, 'gold', 'tick, tock, money, money', [S(40), S(40), N(2), N(2), N(3), _]],
];
const TIER = { white: '#e6e8f6', green: '#8ff0a8', blue: '#8cc4ff', purple: '#dcaaff', gold: '#ffe066' };
function scene() {
  const P = Pen, W = 324, zh = window.ZH_ON ? 1 : 0, RH = 29 + zh * 2, top = 35; P.size(W, top + RH * LIST.length + 47); P.bands(0, 0, W, P.H, ['#17142e', '#1c1836', '#221d42', '#282250'], 8);
  P.text('WHAT YOU CARRY, YOU ROLL', W / 2, 0, '#ffe066', O, { al: .5 }); P.text('the carrier rolls the treasure instead of itself', W / 2, 15, '#cfc8ff', null, { al: .5, max: W - 1 });
  LIST.forEach(([pic, name, price, tier, say, sides], k) => { const y = top + k * RH, c = TIER[tier], d = P.CREW[tier]; P.rect(4, y, W - 8, RH - 3, O); P.rect(5, y + 1, W - 10, RH - 5, P.mix(d.dk, '#17142e', .62)); P.rect(5, y + 1, 26, RH - 5, P.mix(d.die, '#17142e', .45)); P.rect(5, y + 1, W - 10, 1, P.mix(d.die, '#17142e', .2));
    if (tier === 'gold' || tier === 'purple') P.halo(18, y + 13, 13, d.lt, .45); P.loot(pic, 18, y + 21); P.text(name, 35, y - 1, c, O); P.cheese(37 + P.tw(name), y + 4); P.text(String(price), 47 + P.tw(name), y - 1, '#ffe066', O); P.text(say, 35, y + 11 + zh, '#d8d0f4', null, { max: 181 });
    sides.forEach((s, q) => P.mini(tier, s, 183 + q * 23, y + 2 + zh)) });
  const y = top + RH * LIST.length + 1; P.rect(0, y, W, 46, '#140f2e'); P.rect(0, y, W, 1, O); [['loud', 'noise'], ['hush', 'hush'], ['teeth', 'bite'], ['note', 'closes an eye'], ['shine', 'worth more'], ['slip', 'you drop it'], ['ring', 'very bad']].reduce((q, [i, t], k) => { const [x, r] = k === 4 ? [8, 1] : q; P.icon(i, x, y + 5 + r * 15, k === 6 ? '#ff8a8a' : '#ffffff'); P.text(t, x + 16, y + r * 15 + 1, '#e8e0ff', null, { max: W - 1 }); return [x + 16 + P.tw(t) + 12, r] }, [8, 0]);
  P.text('Your animals listen to you. Treasures don\'t.', W / 2, y + 29, '#ffe066', null, { al: .5, max: W - 1 });
}
