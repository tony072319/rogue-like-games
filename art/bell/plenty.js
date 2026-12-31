// What a run can deal you: animals, treasures in five colours, sides to stick on the dice.
const O = '#1a1026';
Object.assign(Pen.ICONS, {
 again: ['....xxxxx.....', '...xxxxxxx.x..', '..xx.....xxx..', '..xx....xxxx..', '..xx..........', '..xx......xx..', '..xx......xx..', '...xx....xx...', '....xxxxxx....', '.....xxxx.....', '..............'],
 bait: ['..............', '.......xxx....', '.....xxxxxx...', '...xxxxxxxxx..', '..xxxxxxxxxx..', '..xxxx.xxxxx..', '..xx.xxxx.xx..', '..xxxxxxx.xx..', '..xxxx.xxxxx..', '..............', '..............'],
 relay: ['..............', '....x.........', '...xx.........', '..xxxxxxxxx...', '...xx.........', '....x....x....', '.........xx...', '...xxxxxxxxx..', '.........xx...', '.........x....', '..............'],
 twins: ['..............', '.xxxxxx.......', '.x....x.......', '.x.xx.x.......', '.x.xx.xxxxxx..', '.x....x....x..', '.xxxxxx.xx.x..', '......x.xx.x..', '......x....x..', '......xxxxxx..', '..............'],
 lucky: ['...xx..xx.....', '..xxxxxxxx....', '..xxxxxxxx....', '...xxxxxx.....', '..xxxxxxxx....', '..xxxxxxxx....', '...xx.xxx.....', '......x.......', '.....xx.......', '....xx........', '..............'],
 grow: ['....xx........', '...xxxx.......', '..xxxxxx......', '....xx....x...', '....xx....x...', '....xx..xxxxx.', '....xx....x...', '....xx....x...', '..............', '..............', '..............'],
 brave: ['..............', '..xxx..xxx....', '.xxxxxxxxxx...', '.xxxxxxxxxx...', '.xxxxxxxxxx...', '..xxxxxxxx....', '...xxxxxx.....', '....xxxx......', '.....xx.......', '..............', '..............'],
 moon: ['....xxxx......', '...xxxx.......', '..xxxx........', '..xxxx........', '..xxxx........', '..xxxxx....x..', '..xxxxxxxxxx..', '...xxxxxxxx...', '.....xxxx.....', '..............', '..............'] });
Pen.THINGS.aid = [['...oooo....', '..oppppo...', '.oppPPppo..', '.opPooPpo..', '.opPoopo...', '.oppPopo...', '..opppo....', '..opppo....', '...oppo.oo.', '....oppoggo', '.....ooggGo', '.......oggo', '........oo.'], { o: O, p: '#e8b088', P: '#ffd8b8', g: '#8a90b0', G: '#d8dcf0' }];
// the 24 treasures of the rules, cheapest colour first
const TIERS = { white: 'button sock cherry thimble', green: 'duck marble yarn battery bulb stamp', blue: 'earring key clock aid cheese catnip pen', purple: 'teeth music ring mirror jack', gold: 'globe watch' };
const LOOT = Object.entries(TIERS).flatMap(([c, l]) => l.split(' ').map(n => [n, c]));
const CREW = 'mouse hamster bat frog cricket hedgehog snail mole magpie squirrel gecko firefly'.split(' ');
const SIDES = [['mouse', 'teeth', 4], ['hamster', 'relay'], ['bat', 'ear'], ['frog', 'jump'], ['cricket', 'note', 3], ['hedgehog', 'brave', 3], ['snail', 'moon'], ['mole', 'teeth', 5], ['magpie', 'lucky'], ['squirrel', 'grow', 1], ['gecko', 'again'], ['firefly', 'twins', 3], ['mouse', 'bait'], ['cricket', 'hush', 4]];
function scene() {
  const P = Pen; P.size(180, 320); P.bands(0, 0, 180, 320, ['#17142e', '#1c1836', '#221d42', '#282250'], 8);
  const cap = (n, s, y) => { const a = P.tw(n), w = a + 5 + P.tw(s); P.text(n, 90 - w / 2, y, '#ffe066', O); P.text(s, 90 - w / 2 + a + 5, y, '#fff6e0', O) };
  cap('12', 'ANIMALS', 1); CREW.forEach((n, k) => { const x = 4 + (k % 6) * 29, y = 17 + Math.floor(k / 6) * 31, c = P.CREW[n]; P.rect(x, y, 27, 29, O); P.rect(x + 1, y + 1, 25, 27, P.mix(c.dk, '#17142e', .25)); P.rect(x + 1, y + 1, 25, 1, c.die); P.halo(x + 13, y + 16, 14, c.die, .45); P.pal(n, x + (n === 'mouse' || n === 'squirrel' || n === 'magpie' ? 12 : 13), y + 26, { nofiddle: 1 }) });
  cap('24', 'TREASURES = 24 DICE', 80); LOOT.forEach(([n, r], k) => { const x = 4 + (k % 6) * 29, y = 96 + Math.floor(k / 6) * 27, t = P.CREW[r], c = t.die; P.rect(x, y, 27, 25, O); P.rect(x + 1, y + 1, 25, 23, P.mix(c, '#17142e', .62)); P.rect(x + 1, y + 22, 25, 2, c); if (r === 'purple' || r === 'gold') P.halo(x + 13, y + 12, 13, c, .6); P.loot(n, x + 14, y + 21) });
  cap('30', 'SIDES, SUCH AS', 205); SIDES.forEach(([w, i, v], k) => side(P, P.CREW[w], 5 + (k % 7) * 25, 223 + Math.floor(k / 7) * 27, i, v));
  P.rect(0, 280, 180, 40, '#140f2e'); P.rect(0, 280, 180, 1, O); P.text('Every run deals you', 90, 281, '#e8e0ff', null, { al: .5 }); P.text('a different handful.', 90, 296, '#ffe066', null, { al: .5 });
}
function side(P, c, x, y, i, v) { const s = 20; P.rect(x + 1, y - 1, s - 2, s + 4, O); P.rect(x - 1, y + 1, s + 2, s, O); P.rect(x, y, s, s + 2, O); P.rect(x + 1, y + 1, s - 2, s, c.dk); P.rect(x + 1, y + 1, s - 2, s - 2, c.die); P.rect(x + 2, y + 1, s - 4, 1, c.lt); P.icon(i, x + 4, y + (v ? 3 : 5), P.mix(c.dk, '#000000', .3)); P.icon(i, x + 4, y + (v ? 2 : 4), '#fffbe8'); if (v) for (let k = 0; k < v; k++) { const q = x + s / 2 - (v * 4 - 1) / 2 + k * 4; P.rect(Math.round(q), y + 15, 3, 3, O); P.rect(Math.round(q), y + 15, 3, 2, '#ffe066') } }
