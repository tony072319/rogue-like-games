// Eleven more things from the giant's drawers.
(function (root) {
const P = root.Pen, O = '#1a1026', G = { o: O, y: '#ffc83c', Y: '#fff0a0', h: '#c8841c' };
const NEW = {
 music: [['.....ooo.....', '.....oPo.....', '....opppo....', '...oooPooo...', '..ooooooooo..', '.oaAAAAAAAao.', '.oayaYayaYaoo', '.oaAyAAyAAaoy', '.oayaYayaYaoo', '.oaaaaaaaaao.', '.odddddddddo.', '.ooooooooooo.'], { ...G, a: '#b8683a', A: '#e09858', d: '#7a3c1c', p: '#ff9ab8', P: '#ffd8e4' }],
 globe: [['....ooooo....', '..oobbbbboo..', '.obWbbbbbbbo.', '.obbbwbbbwbo.', 'obWbbgbbbbbbo', 'obbbgggbbwbbo', 'obwbgggbbbbbo', 'obbgggggbbbdo', '.obbbrbbbwdo.', '.owwwwwwwwwo.', '..oowwwwwoo..', '..oRRRRRRRo..', '.orrrrrrrrro.', '.ooooooooooo.'], { o: O, b: '#7ab8f0', d: '#4a80c8', W: '#ffffff', w: '#ffffff', g: '#2f9a5a', r: '#a82a34', R: '#f06a5a' }],
 mirror: [['...ooooo...', '..oyyyyyo..', '.oyCCCCCyo.', 'oyCCWWCCCyo', 'oyCWWCCCCyo', 'oyCCCCCCcyo', 'oyCCCCCccyo', '.oyCCcccyo.', '..oyyyyyo..', '...ooyoo...', '....oyo....', '....oho....', '....oyo....', '....oho....', '....ooo....'], { ...G, C: '#bfeaff', c: '#7ab8e0', W: '#ffffff' }],
 pen: [['...........oo.', '..........obbo', '.........obBbo', '........obBbo.', '.......obBbo..', '......oyBbo...', '.....obyyo....', '....obBbyo....', '...obBbo......', '..oyybo.......', '..oyyo........', '.oWyo.........', '.okoo.........', 'oo............'], { ...G, b: '#3a4aa8', B: '#7a90f0', W: '#ffffff', k: '#3a4aa8' }],
 stamp: [['w.w.w.w.w.w.w', 'wwwwwwwwwwwww', '.wrrrrrrrrrw.', 'wwrrWrrrWrrww', '.wrrWWrWWrrw.', 'wwrrWWWWWrrww', '.wrrWkWkWrrw.', 'wwrrWWpWWrrww', '.wrrrWWWrrrw.', 'wwrrrrrrrrrww', '.wwwwwwwwwww.', 'w.w.w.w.w.w.w'], { w: '#fff6e4', r: '#d0485a', W: '#ffd8a0', k: O, p: '#d0485a' }],
 earring: [['...oooo...', '..oyyyyo..', '..oyooyo..', '..oo.oyo..', '....oyo...', '...oyyyo..', '..owWwwwo.', '.owWWwwwdo', '.owWwwwwdo', '.owwwwwddo', '..owwwddo.', '...ooooo..'], { ...G, w: '#f0e8f8', W: '#ffffff', d: '#b8a8d0' }],
 catnip: [['.....oo....', '....oggo...', '.oo.oggo.oo', 'oggoogoogGo', 'ogGgogoGggo', '.ogggogggo.', '..oogogoo..', '.oo.ogo.oo.', 'oggoogoogGo', 'ogGggogGggo', '.oogggggoo.', '...oogoo...', '....ogo....', '....ooo....'], { o: O, g: '#4aa84a', G: '#a8e878' }],
 sock: [['..oooooooo..', '..orrrrrro..', '..owwwwwwo..', '..orrrrrro..', '..owwwwwwo..', '..orrrrrro..', '..owwwwwwoo.', '..orrrrrrrro', '..ohwwwwwwho', '..ohhrrrrhho', '...ooooooooo'], { o: O, r: '#e0484e', w: '#fff2e0', h: '#3f6ab0' }],
 thimble: [['..oooooo..', '.osSSssdo.', '.oSsdsdso.', '.osdsdsdo.', 'oSsdsdsddo', 'osdsdsdsdo', 'oSsdsdsddo', 'osdsdsdsdo', 'oyyyyyyyho', 'oYyyyyyyho', '.oooooooo.'], { ...G, s: '#b8c0d8', S: '#f4f8ff', d: '#7a84a8' }],
 pointer: [['............r..', '.ooooooooooo.r.', 'oSSSSSrrSSSorrr', 'ossssskksssoRWR', 'odddddkkdddorrr', '.ooooooooooo.r.', '............r..'], { o: O, S: '#c8d0e8', s: '#8a94b8', d: '#5a6488', k: '#3a3f60', r: '#ff5a4a', R: '#ffa08a', W: '#ffffff' }],
 watch: [['....ooo....', '...oy.yo...', '...oyyyo...', '...ooyoo...', '..oyyyyyo..', '.oywwwwwyo.', 'oywwwkwwwyo', 'oywwwkwwwyo', 'oywwwkkwwyo', 'oywwwwwwwyo', '.oywwwwwyo.', '..ohhhhho..', '...ooooo...'], { ...G, w: '#fff8e4', k: '#a02c48' }],
};
Object.assign(P.THINGS, NEW);
for (const [n, [r]] of Object.entries(NEW)) { const w = r[0].length; r.forEach((q, i) => { if (q.length !== w) console.error(n, 'row', i, 'is', q.length, 'not', w) }) }
})(window);
