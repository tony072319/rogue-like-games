'use strict';
// 测试共用：记对错、报结果。不用测试框架，有一条不过就以 1 退出
let fails = 0, checks = 0; const said = {};
// 同一种错最多说三次
function ok(c, name, more) {
  checks++; if (c) return true;
  fails++; said[name] = (said[name] || 0) + 1;
  if (said[name] <= 3) console.log(`  ✗ ${name}${more === undefined ? '' : '：' + JSON.stringify(more).slice(0, 900)}`);
  return false;
}
const same = (a, b, name) => ok(JSON.stringify(a) === JSON.stringify(b), name, { 得到: a, 应该: b });
// 一段测试；f 可以返回一句话，跟在后面报出来
function part(name, f) {
  const t = Date.now(), before = fails, note = f();
  console.log(`${fails > before ? '✗' : '✓'} ${name}${note ? '：' + note : ''}（${Date.now() - t} 毫秒）`);
}
const bad = () => fails; // 错了几处，错太多就别接着跑了
function done() {
  console.log(fails ? `✗ ${checks} 处检查，${fails} 处不对` : `✓ ${checks} 处检查全过`);
  process.exitCode = fails ? 1 : 0;
}
module.exports = { ok, same, part, bad, done };
