'use strict';
// 新颜色：给新怪用的。每个颜色两个样子：[暗处, 灯下]
(function (A) {
const add = {
  ik0: ['#0b0816', '#0e0a1a'], ik1: ['#1d1638', '#2a1f4a'], ik2: ['#35296a', '#4a3a86'], ik3: ['#5a4a9c', '#7d6ad0'], ik4: ['#a89af0', '#c4b8ff'],
  wm0: ['#3a1a3c', '#5a2440'], wm1: ['#7a3a66', '#c45a86'], wm2: ['#b06a90', '#f28cae'], wm3: ['#e0a8c0', '#ffc6d6'],
  mt0: ['#2e2440', '#4a3428'], mt1: ['#5e4a70', '#94683e'], mt2: ['#9a86a8', '#d8ae70'], mt3: ['#d8cce0', '#fbe6b4'],
  cr0: ['#3c0e26', '#5e1018'], cr1: ['#7a1c3a', '#b4242a'], cr2: ['#b43c56', '#ee4a34'], cr3: ['#e08a94', '#ff9670'],
  ir0: ['#1c2238', '#2a2c40'], ir1: ['#4a5878', '#6e7690'], ir2: ['#8898bc', '#aeb8cc'], ir3: ['#ccdaf2', '#eef4fc'],
  ct0: ['#3a1c2e', '#6a2c10'], ct1: ['#7a3c34', '#c8601c'], ct2: ['#b8683c', '#f8942c'], ct3: ['#e4a868', '#ffc868'], ct4: ['#d8ccd0', '#fff2dc'],
};
for (const k in add) if (!A.PAL[k]) { A.PAL[k] = add[k]; A.K.push(k) }
})(window.ART);
