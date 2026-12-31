// Seven more animals you can win over during a run. Drawn as a left half and mirrored; tails and shells are added on one side.
(function (root) {
const P = root.Pen, O = '#1a1026', both = h => h.map(r => { const m = r + [...r].reverse().join(''); return m.replace(/kkW/g, 'Wkk').replace(/ddW/g, 'Wdd') });
const NEW = {
 hedgehog: { die: '#b8743c', dk: '#6a3c18', lt: '#ffcf98', map: { o: O, a: '#6a4a3c', b: '#c8a07a', f: '#ffe4c0', p: '#f4a0a0', W: '#ffffff', k: '#120a1c', n: '#4a2030', w: '#fff6e4', s: '#b8743c', S: '#6a3c18' }, rows: both([
  '.....o...o', '....obo.ob', '..ooobaoba', '..obaabaab', '..oaabaaba', '.ooabaabaa', 'obaaabffff', '.oabafffff', '.oaafWkkff', 'obaafkkkff', '.oabfkkkfn', '.oaapffffn', '..oafffffo', '..ooafffff', '...ossssss', '..oaSsssss', '..oafwwwww', '..oofwwwww', '....offwww', '....oppo..', '.....oo...']) },
 snail: { die: '#e0688a', dk: '#8a2c4c', lt: '#ffb8cc', map: { o: O, a: '#e0688a', A: '#a03c60', l: '#ffe0a8', p: '#f4a08a', W: '#ffffff', k: '#120a1c', w: '#fff2d8', s: '#5a8fd0', S: '#2c5a94' }, rows: [
  '.ooo...ooo..........', 'oWkko.oWkko.........', 'okkko.okkko.ooooo...', '.oooo..oooooaaaaaoo.', '..olo..oloaaAAAAaaao', '..olo..oloaAaaaaAaao', '..olooooloAaaAAaaAao', '.oollllllooaAaaAaAao', 'ollllllllloaAaAAaAao', 'olpllllpllooAaaaaAao', 'ollloollllooaAAAAaao', 'ollllllllllooaaaaao.', '.olllllllllloooooo..', '..osssssssolllllllo.', '..oSsssssSollllllllo', '..olwwwwwlllllllllwo', '.ollwwwwwwwwwwwwwwlo', 'oooooooooooooooooooo'] },
 mole: { die: '#6a6f94', dk: '#343860', lt: '#c0c8f0', map: { o: O, a: '#55506e', g: '#ffd23f', G: '#bfeaff', k: '#120a1c', p: '#f48aa0', P: '#ffc0cc', w: '#d8c8c8', W: '#ffffff', s: '#e0703a', S: '#8f3a16' }, rows: both([
  '......oooo', '....ooaaaa', '...oaaaaaa', '..oaaaaaaa', '..oaaaaaaa', '.oaaoooooa', '.oaogGGgoo', '.oaogkkgog', '.oaogGkgoo', '.oaaoooopp', '.oaaaaapPP', '.oawwwwppp', '..owwwwwoo', '..oowwwwww', '...ossssss', '.oooSsssss', 'oWpooaawww', 'opppoaawww', 'oWWooaaaww', '.oo.oppooo', '.....oo...']) },
 magpie: { die: '#3a6ad0', dk: '#1c3478', lt: '#a0c8ff', map: { o: O, k: '#2c2846', b: '#3a6ad0', B: '#6fa8ff', W: '#ffffff', d: '#120a1c', y: '#ffb52e', Y: '#ffe08c', w: '#f4f0ff', s: '#ffd23f', S: '#c88a1c' }, rows: both([
  '.......ooo', '.....ookkk', '....okkkkk', '...okkkkkk', '...okWWWkk', '...okWddkk', '...okWddky', '...okkkkyY', '....okkkoy', '...obkkkko', '..obbkkkkk', '..obbsssss', '.obBkSssss', '.obBkwwwww', '.oBkkwwwww', '.okkowwwww', '..oo.owwww', '.....ooyoo', '......oyo.', '.....oyyo.', '.....oooo.']),
  tail: ['oo.......', 'okkoo....', '.okkboo..', '..okbBBoo', '...obBkko', '....okkko', '.....ooo.'], tx: 14, ty: 12 },
 squirrel: { die: '#d0502c', dk: '#7a2410', lt: '#ffb090', map: { o: O, a: '#a83c1c', b: '#e07038', p: '#f4a0a0', W: '#ffffff', k: '#120a1c', n: '#5a2030', w: '#fff0dc', s: '#3fae9c', S: '#1f6a64' }, rows: both([
  '...o......', '..oao.....', '..oaao....', '..oapaoooo', '..oapabbbb', '..oaabbbbb', '..oabbbbbb', '..obbWkkbb', '..obbkkkbb', '..obbkkkbn', '..obpwwwwn', '...obwwwwo', '....oowwww', '....osssss', '...obSssss', '..obbowwww', '..obowwwww', '...oobwwww', '....obbboo', '....oppo..', '.....oo...']),
  tail: ['....ooo...', '..oobbboo.', '.oabbbbbao', '.oabbbbbao', '..oabbbbao', '...oabbbao', '...oabbbao', '..oabbbbao', '.oabbbbao.', '.oabbbao..', '..oooooo..'], tx: 12, ty: 5 },
 gecko: { die: '#3fae9c', dk: '#1f5a54', lt: '#a8f0e0', map: { o: O, g: '#58c8b0', d: '#e8688c', l: '#ffe4a8', p: '#ffb0a0', W: '#fff2a0', k: '#120a1c', s: '#f0688c', S: '#a03458' }, rows: both([
  '...oooo...', '..oWWWWo..', '.oWWWkWWoo', '.oWWWkWWgg', '.oWWWkWWgg', '.ogWWWWggg', '.ogggggggg', 'ogggdggggg', 'oggggggggd', 'oggogggggg', '.oggoooooo', '..olllllll', '...oolllll', '.oo.osssss', 'oggooSssss', 'opgggollll', '.ooogollll', '..oggollll', '.oggoogggg', '.oppo.oooo', '..oo......']),
  tail: ['...oooo', '..ogggo', '..ogoo.', '..oggo.', 'oooggo.', 'ogdggo.', '.oooo..'], tx: 14, ty: 11 },
 firefly: { die: '#c8b01c', dk: '#6a5a08', lt: '#fff6a0', map: { o: O, r: '#7a4a5c', W: '#ffffff', k: '#120a1c', w: '#c8dcff', b: '#5a3446', y: '#ffd23f', Y: '#fff27a', s: '#4a62c8', S: '#24348a' }, rows: both([
  '....o.....', '.....o....', '......oooo', '.....orrrr', '....orrrrr', '...orWWWrr', '...orWkkrr', '...orWkkrr', '...orrrrrr', '....orrrro', '.oo..oorrr', 'owwo.ossss', 'owwwoSssss', 'owwwobbbbb', '.owwobyyyy', '..ooobyyYY', '....oyYYWW', '....oyYYWW', '.....oyYYY', '......oyyy', '.......ooo']) },
};
Object.assign(P.CREW, NEW);
for (const [n, a] of Object.entries(NEW)) a.rows.forEach((r, i) => { if (r.length !== 20) console.error(n, 'row', i, 'is', r.length) });
})(window);
