// Everyday things, worth a fortune if you are five centimetres tall. One string per row, one letter per colour.
(function (root) {
const P = root.Pen, O = '#1a1026', G = { o: O, y: '#ffc83c', Y: '#fff0a0', h: '#c8841c' };
const L = P.THINGS = {
 ring: [['...ooooooo...', '..oWWCcCWWo..', '.oWCcWWWcCWo.', '.oCcWWCWWcCo.', '..oCcWCWcCo..', '...oCcCcCo...', '...ooCcCoo...', '..oyyoooyyo..', '.oyYo...oyho.', '.oYo.....oho.', '.oYo.....oho.', '.oyYo...oyho.', '..oyyoooyho..', '...ooyyhoo...', '.....ooo.....'], { ...G, W: '#ffffff', C: '#6fd8ff', c: '#b8f0ff' }],
 battery: [['...ooo...', '..osSso..', '.ooooooo.', '.oyYyyho.', '.oyYyyho.', '.oyYyyho.', '.okKkkko.', '.okKwkko.', '.okwwwko.', '.okKwkko.', '.okKkkko.', '.okKkkko.', '.okKkkko.', '.ooooooo.'], { ...G, y: '#e08a3c', Y: '#ffc890', h: '#a8561c', s: '#a8b0c8', S: '#f0f4ff', k: '#34304c', K: '#5a5680', w: '#ffffff' }],
 timer: [['......oo.....', '...ooogGoo...', '..orrgGgrro..', '.orRrggrrrro.', 'orRRrrrrrrrro', 'orRrrrrrrrrdo', 'owkwwkwwkwwko', 'owwwwwkwwwwwo', 'orrrrrrrrrrdo', 'orrrrrrrrrddo', '.orrrrrrrddo.', '..orrrrrddo..', '...ooooooo...'], { o: O, r: '#e8483c', R: '#ff9a84', d: '#a82a34', g: '#4aa84a', G: '#8fdc6a', w: '#fff6e4', k: '#3a2030' }],
 teeth: [['..oooo...oooo..', '.oppppoooppppo.', 'oqpppppppppppPo', 'opWpWpWpWpWpWpo', 'oWWoWWoWWoWWoWo', '.ooooooooooooo.', 'oWWoWWoWWoWWoWo', 'opWpWpWpWpWpWpo', 'oqpppppppppppPo', '.oPPPPPPPPPPPo.', '..ooooooooooo..'], { o: O, p: '#f07a90', q: '#ffb8c4', P: '#b84464', W: '#ffffff' }],
 marble: [['...ooooo...', '.oobbbbboo.', '.obWWbbbbo.', 'obWWbbgbbdo', 'obWbbggbbdo', 'obbbggybbdo', 'obbggyybbdo', 'obbgyybbddo', '.obbybbbdo.', '.ooddddddo.'.slice(0, 11), '...ooooo...'], { o: O, b: '#5a9ae8', d: '#2f5ab0', W: '#ffffff', g: '#8fe0c0', y: '#ffe066' }],
 key: [['..oooo..', '.oyYyho.', 'oyo..oho', 'oYo..oho', 'oyo..oho', '.oyyyho.', '..oyho..', '..oyho..', '..oyho..', '..oyho..', '..oyyyo.', '..oyhoo.', '..oyyyo.', '..oyhoo.', '...oo...'], G],
 cherry: [['......ooo..', '.....ogGgo.', '....odogo..', '...odo.odo.'.slice(0, 11), '..odo...odo', '.oooo..oooo'.slice(0, 11), 'orRro.orRro', 'orrro.orrro', 'orrdo.orrdo', '.ooo...ooo.'], { o: O, r: '#e0344c', R: '#ffb0b8', d: '#8a1c3c', g: '#4aa84a', G: '#8fdc6a' }],
 cheese: [['........oooo...', '......ooYYyyoo.', '....ooYYyyyyyyo', '..ooYYyyyyyyyyo', 'ooYYYYYYYYYYYYo', 'oyyyyhhyyyyyyho', 'oyyyyyyyyyhhyho', 'oyhhyyyyyyhhyho', 'oyhhyyyhyyyyyho', 'ohhhhhhhhhhhhho', '.ooooooooooooo.'], { ...G, y: '#ffd048', Y: '#fff2a0', h: '#d8902c' }],
 button: [['..ooooo..', '.orRRrro.', 'orRrrrrdo', 'oRrorordo', 'orrrrrrdo', 'orrorordo', 'orrrrrddo', '.orrrddo.', '..ooooo..'], { o: O, r: '#3fae9c', R: '#a8f0e0', d: '#1f6a64' }],
 bulb: [['..ooooo..', '.oyyyyyo.', 'oyWWyyyyo', 'oyWyyyyyo', 'oyyoyoyyo', 'oyyyoyyyo', '.oyyoyyo.', '..oyoyo..', '..osSso..', '..osSso..', '..osSso..', '...ooo...'], { o: O, y: '#fff0a0', W: '#ffffff', s: '#a8b0c8', S: '#f0f4ff' }],
 lolly: [['..ooooo..', '.opWWppo.', 'opWppWppo', 'oWppppWpo', 'oWpWWpWpo', 'opWppWppo', 'oppWWpppo', '.opppppo.', '..ooooo..', '...owo...', '...owo...', '...owo...', '...owo...', '...owo...', '...ooo...'], { o: O, p: '#f0688c', W: '#ffe4ec', w: '#fff6e4' }],
 bell: [['.....ooo.....', '....oy.yo....', '....ooooo....', '...oYYyyho...', '..oYYyyyyho..', '..oYyyyyyho..', '..oYyyyyyho..', '.oYYyyyyyhho.', '.oYyyyyyyyho.', 'ohhhhhhhhhhho', 'oYyyyoooyyyho', '.oooookkooooo'.slice(0, 13), '.....okko....', '......oo.....'], { ...G, k: '#5a2a14' }],
 yarn: [['...ooooo....', '.oopPppPoo..', '.opPppPppPo.', 'opPppPppPppo', 'oPppPppPpppo', 'oppPppPppPdo', 'opPppPppPpdo', 'oPppPppPpddo', '.oppPppPddo.', '..oopppddoo.', '....ooooo.oo'], { o: O, p: '#8a6ad8', P: '#c8b0ff', d: '#5a3fa0' }],
};
P.loot = (n, x, y, o = {}) => { const [r, m] = L[n], z = o.z || 1, w = Math.max(...r.map(q => q.length)); P.art(r, Math.round(x - w * z / 2), Math.round(y - r.length * z), m, { z, flip: o.flip, mono: o.mono }) };
P.cheese = (x, y, z = 1) => P.art(['.....oo.', '...ooYYo', '.ooYyyyo', 'oYYYYYYo', 'oyhyyyho', 'oyyyhyho', 'ohhhhhho', '.oooooo.'], Math.round(x), Math.round(y), L.cheese[1], { z });
})(window);
