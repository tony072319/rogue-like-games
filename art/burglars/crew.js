// The crew, the guard and the shark. One string per row, one letter per colour. All drawn by hand for this game.
(function (root) {
const P = root.Pen, O = '#1a1026';
const C = {
 raccoon: { die: '#4f8fd0', dk: '#24508a', lt: '#9fd0ff', map: { o: O, g: '#8b8fa6', G: '#b9bed2', d: '#2f2b44', w: '#f4f0ea', p: '#d98a9a', W: '#ffffff', k: '#120a1c', n: '#120a1c', s: '#4f8fd0', S: '#24508a', t: '#b9bed2', T: '#3b3654' }, rows: [
  '..ooo..........ooo..', '.ogggo........ogggo.', '.ogppgoooooooogppgo.', '.oggggggggggggggggo.', '..oggGGGGggGGGGggo..', '..ogGwwwGggGwwwGgo..', '.ogwwddddggddddwwgo.',
  '.ogddWWWddddWWWddgo.', '.owddWkkddddkkWddwo.', '.owddWkkdwwdkkWddwo.', '..owwdddwwwwdddwwo..', '...owwwwwnnwwwwwo...', '....oowwwoowwwoo....', '.....osssssssso.....',
  '....ogSssssssSgo....', '...oggGGwwwwGGggo...', '...ogoGwwwwwwGogo...', '...oddoGwwwwGoddo...', '....ooogGGGGgooo....', '.....oggooooggo.....', '....odddo..odddo....', '.....ooo....ooo.....'],
  tail: ['...oooo.', '..ottTTo', '.ottTTto', '.oTTttTo', 'oTTttTTo', 'ottTTtto', 'otTTttTo', 'oTTttTo.', 'ottTTo..', '.ooto...', '..oo....'], tx: 13, ty: 9 },
 cat: { die: '#8a5fd0', dk: '#4c2f8c', lt: '#cdb0ff', map: { o: O, a: '#3a3560', b: '#5b5590', p: '#f08aa0', Y: '#ffe066', k: '#120a1c', w: '#e8e4f4', s: '#e0484e', S: '#9a2536' }, rows: [
  '..o..............o..', '.oao............oao.', '.oapo..........opao.', '.oappooooooooooppao.', '.oaaaabbaaaabbaaaao.', '.oaabbaaaaaaaabbaao.', '.oaaYYYaaaaaaYYYaao.', '.oaYYkkYaaaaYkkYYao.', '.oaYYkkYaaaaYkkYYao.', '.oaaYkkYaaaaYkkYaao.', '..oaaaaaappaaaaaao..', '...oaaabwoowbaaao...', '....ooaaaaaaaaoo....', '.....osssssssso.....',
  '....oaSssssssSao....', '...oaabbaaaabbaao...', '...oaoabbbbbbaoao...', '...obbobbbbbbobbo...', '....ooobbbbbbooo....', '.....oaaooooaao.....', '....obbbo..obbbo....', '.....ooo....ooo.....'],
  tail: ['.oo.....', 'oaao....', 'oabao...', '.oabao..', '..oaao..', '..oaao..', '.oaao...', 'oaao....', 'oao.....', 'oo......'], tx: 14, ty: 8 },
 owl: { die: '#d89a34', dk: '#8a5414', lt: '#ffdb8c', map: { o: O, b: '#8a5a34', c: '#c89058', B: '#6a4024', W: '#fff6dc', k: '#120a1c', y: '#ffb52e', w: '#f0d8b0', s: '#d89a34' }, rows: [
  '..oo............oo..', '..oboo........oobo..', '..obbboooooooobbbo..', '..obbbbbbbbbbbbbbo..', '.obccccbbbbbbccccbo.', '.ocWWWWcbbbbcWWWWco.', '.ocWkkkWcbbcWkkkWco.', '.ocWkWkWcyycWkWkWco.', '.ocWkkkWcyycWkkkWco.', '.ocWWWWcbyybcWWWWco.', '.obccccbwwwwbccccbo.', '.oBbbbwcwwcwwbbbbBo.', 'oBBbwwwwcwwcwwwbbBBo', 'oBBbwcwwwcwwwcwbbBBo',
  'oBBbwwwcwwwcwwwbbBBo', 'oBBbwcwwwcwwwcwbbBBo', '.oBbbwwcwwwcwwbbBBo.', '..oBbbwwwcwwwbbBoo..', '...oobbwwwwwbbooo...', '.....oyyoooyyo......', '....oyyyo.oyyyo.....', '.....ooo...ooo......'] },
 kangaroo: { die: '#e0703a', dk: '#8f3a16', lt: '#ffb88c', map: { o: O, a: '#c8763c', b: '#e8a468', d: '#8f4a20', w: '#f8dcb0', k: '#120a1c', W: '#ffffff', p: '#f09a90', n: '#3a1a1c', g: '#ffd23f', G: '#fff0a0', h: '#c88a1c' }, rows: [
  '....oo......oo......', '...oaao....oaao.....', '...oapao..oapao.....', '...oapao..oapao.....', '...oapaoooapaao.....', '...oaabbbbbbaao.....', '..oaabbbbbbbbaao....', '..oabWkbbbbWkbao....', '..oabkkbbbbkkbao....', '..oabbbwwwwbbbao....', '...oabwwnnwwbao.....', '....oawwwwwwao......', '.....oowwwwoo.......', '....oaaabbaaao......', '...oaabbwwbbaao.....', '..oaaoawwwwaoaao....',
  '..obboggGgggobbo....', '...oohGGgggghoo.....', '...oowwwwwwwwoo.....', '...owwwwwwwwwwo.....', '...oawwwwwwwwao.....', '...oaaoooooaaoo.....', '..obbbbo..obbbbo....', '...oooo....oooo.....'],
  tail: ['......oo', '.....oao', '....oaao', '...oaao.', '..oaao..', 'ooaao...', 'aaao....', 'ooo.....'], tx: 13, ty: 14 },
 skunk: { die: '#3fae7c', dk: '#17684a', lt: '#a0f0c8', map: { o: O, a: '#2c2840', b: '#4a4566', w: '#f6f2ff', W: '#ffffff', k: '#120a1c', p: '#f08aa0', n: '#f08aa0', s: '#3fae7c', S: '#17684a' }, rows: [
  '...ooo........ooo...', '..oabao......oabao..', '..oapaoooooooopaao..', '..oaaaaawwwwaaaaao..', '..oaaaaawwwwaaaaao..', '.oaaaaaawwwwaaaaaao.', '.oaaWWWaawwaaWWWaao.', '.oaaWkkaawwaakkWaao.', '.oaaWkkaawwaakkWaao.', '.oabaaaaawwaaaaabao.', '..oabbaawwwwaabbao..', '...oabbwwnnwwbbao...', '....oobbwwwwbboo....', '.....osssssssso.....',
  '....oaSssssssSao....', '...oaabbbbbbbbaao...', '...oaobbbbbbbboao...', '...obbobbbbbbobbo...', '....ooobbbbbbooo....', '.....oaaooooaao.....', '....obbbo..obbbo....', '.....ooo....ooo.....'],
  tail: ['...ooooo...', '..owwwwwo..', '.owwwaawwo.', '.owwaaaawwo', 'owwaaaaawwo', 'owwaaaaawwo', 'owwaaaaawo.', '.owwaaaawo.', '.owwaaawwo.', '..owaaawo..', '..owaawo...', '...oaao....', '...ooo.....'], tx: 12, ty: 3 },
};
P.CREW = C;
// one animal. (x,y) is the middle of its feet. o: { flip, up: arms up holding something, sleep, dim }
P.pal = (n, x, y, o = {}) => { const a = C[n], h = a.rows.length, z = o.z || 1, w = 20, X = Math.round(x - w / 2 * z), Y = Math.round(y - h * z), m = o.dim ? Object.fromEntries(Object.entries(a.map).map(([k, c]) => [k, k === 'o' ? c : P.mix(c, o.dimc || '#141232', o.dim)])) : a.map;
  if (a.tail) { const tw = Math.max(...a.tail.map(r => r.length)); P.art(a.tail, o.flip ? X + (w - a.tx - tw) * z : X + a.tx * z, Y + (a.ty + (o.wag || 0)) * z, m, { z, flip: o.flip }) }
  P.art(a.rows, X, Y, m, { z, flip: o.flip }) };
// only the head, for the dice and the lists
P.head = (n, x, y, o = {}) => { const a = C[n]; P.art(a.rows.slice(0, n === 'kangaroo' ? 13 : 13), Math.round(x) - 10 * (o.z || 1), Math.round(y), o.dim ? Object.fromEntries(Object.entries(a.map).map(([k, c]) => [k, k === 'o' ? c : P.mix(c, '#141232', o.dim)])) : a.map, { z: o.z || 1, flip: o.flip }) };

// The night guard: a bulldog in a cap with a lamp
const DOG = ['......oooooooooo........', '.....occccccccccoo......', '....occcyycccccccco.....', '....occcyycccccccco.....', '...oCCCCCCCCCCCCCCCo....', '...oooooooooooooooooo...', '..oabbbbbbbbbbbbbbbao...', '.oaaobbbbbbbbbbbbboaao..', '.oaaobWkkbbbbkkWbboaao..', '.oaaobkkkbbbbkkkbboaao..', '.oaaobbbbwnnwbbbbboaao..', '..oaobbwwwnnwwwbbboao...', '...oobwwwwoowwwwbboo....', '....obwwoowwoowwbo......', '....obwWowwwwoWwbo......', '....oobwwwwwwwwboo......', '...occcoooooooocccco....', '..occcccccyyccccccco....', '..occoccccyycccccocco...', '..obboccccccccccobbbo...', '..obboccccyyccccobbo....', '...ooocccccccccccooo....', '....oCCCCCCCCCCCCo......', '....oCCCCoooCCCCCo......', '....oCCCo...oCCCCo......', '...okkkko...okkkkko.....', '...oooooo...oooooo......'];
const DM = { o: O, a: '#7a5238', b: '#c89468', w: '#f4e2c8', W: '#ffffff', k: '#120a1c', n: '#120a1c', c: '#34508c', C: '#22345f', y: '#ffd23f' };
P.dog = (x, y, o = {}) => { const z = o.z || 1; P.art(DOG, Math.round(x - 12 * z), Math.round(y - DOG.length * z), o.map || DM, { z, flip: o.flip }) };
// The shark you owe money to
const SHARK = ['...........oo...........', '..........oaao..........', '.........oaaao..........', '........oaaaaooo........', '......ooaaaaaaaaoo......', '....ooaabbbbbbbaaaoo....', '...oaabbbbbbbbbbbbaao...', '..oaabbWWbbbbbbWWbbaao..', '..oabbbWkkbbbbkkWbbbao..', '..oabbbbkkbbbbkkbbbbao..', '..oabbbbbbbbbbbbbbbbao..', '..oawwwwwwwwwwwwwwwwao..', '..oawooooooooooooooowao.', '...oaotototototototoao..', '...oawoooooooooooowao...', '....oawwwwwwwwwwwwao....', '.....oowwwwwwwwwwoo.....', '....osssooowwooossso....', '...ossssswororwssssso...', '..osssssswwrrwwsssssso..', '..ossosssswrrwsssosso...', '..ossossssswrsssssosso..', '..oaaosssssrsssssoaao...', '...ooossssyssssssooo....', '....osssssssssssso......', '....ossssooosssso.......', '....osssso..osssso......', '....okkkko..okkkko......'];
const SM = { o: O, a: '#4a6a94', b: '#7a9cc4', w: '#eef4fc', W: '#ffffff', k: '#120a1c', t: '#ffffff', s: '#3a3450', r: '#e0484e', y: '#ffd23f' };
P.shark = (x, y, o = {}) => { const z = o.z || 1; P.art(SHARK, Math.round(x - 12 * z), Math.round(y - SHARK.length * z), SM, { z, flip: o.flip }) };
})(window);
