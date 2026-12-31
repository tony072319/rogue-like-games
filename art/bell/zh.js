// The same pictures with Chinese words: ZH=1 node draw.js turn turn-zh.gif 3
// Every text goes through this list on its way to the pen, so the drawings themselves stay the same.
window.ZH_ON = 1;
{
  const ZH = {
    // turn
    'NIGHT 3': '第三晚', '400 of 600': '400/600', 'HOME': '回家', 'HER DIE': '猫骰子', 'OPEN': '开了', '200 to go': '还差 200',
    'Turn 1 · quiet': '第1回合 没动静', 'Turn 1 · 1 noise': '第1回合 动静1', 'Turn 2 · quiet': '第2回合 没动静', 'Turn 2 · 1 noise': '第2回合 动静1', 'Turn 2 · 6 noise!': '第2回合 动静6！', 'Turn 2 · 3 noise left': '第2回合 动静还剩3', 'She wants the frog!': '猫盯上青蛙了！',
    '2 rolls left': '还能掷2次', '1 roll left': '还能掷1次', 'ROLL AGAIN': '再掷一次', 'END TURN': '结束回合',
    'roll': '掷！', 'keep the good ones': '好的留下', 'roll the rest again': '剩下的再掷一次', '3 + 2 opens the box': '3 + 2，箱子咬开了',
    'what is it…': '里面是什么……', 'not bad…': '还不错……', 'oh!': '哟！', 'OH!': '哇！！', 'GOLD!!!': '金的！！！', 'a golden alarm clock: 208!': '一只金闹钟！值 208', 'the frog grabs it': '青蛙一把抱住',
    'now the frog rolls the CLOCK': '从现在起，青蛙掷的是闹钟', "the clock's six sides": '闹钟的六个面', 'go home? no… one more room': '回家？不……再进一间', 'again? 1 in 6, it rings…': '再掷吗？六面里有一面会响', 'a 3, please…': '来个 3 吧……',
    'door open! but the clock…': '门开了！可是闹钟……', 'ring 5, and 1 for the roll': '闹钟响 5，再掷那次响 1', 'RIIING!': '叮铃铃！', 'cricket and bat hush 3': '蛐蛐和蝙蝠捂住 3', '3 left: three eyes open': '还剩 3：猫睁开三只眼', 'now SHE rolls…': '轮到猫掷了……', 'uh oh': '糟了', "SHE'S AWAKE!": '猫醒了！',
    'THROW THE CLOCK: lose 208': '把闹钟扔给猫：少 208', 'RISK IT: 3 in 6, lose both': '搏一把：五成连蛙带钟全丢',
    // treasures
    'WHAT YOU CARRY, YOU ROLL': '抱着什么，就掷什么', 'the carrier rolls the treasure instead of itself': '谁抱起宝贝，谁的骰子就变成那件宝贝',
    'BUTTON': '纽扣', 'boring, so it is safe': '平平无奇，图个安全', 'SOCK': '袜子', 'soft and quiet': '软乎乎，没声音', 'MARBLE': '玻璃珠', 'rolls out of your paws': '老从爪子里滚走', 'BATTERY': '电池', 'gives you a bite': '带电，帮你咬一口', 'KEY': '钥匙', 'opens things, jingles': '能开锁，一路叮当响', 'ALARM CLOCK': '闹钟', 'one side RINGS': '有一面会响',
    'FALSE TEETH': '假牙', 'bite well, never shut up': '咬得狠，嘴也停不住', 'JACK-IN-THE-BOX': '弹簧小丑', 'nothing, nothing… BOING': '没事，没事……嘣！', 'DIAMOND RING': '钻戒', 'shines: worth more': '闪一下就更值钱', 'MUSIC BOX': '八音盒', 'loud, or a lullaby': '不是吵醒，就是哄睡', 'GOLD WATCH': '金表', 'tick, tock, money, money': '滴答滴答，越走越值钱',
    'noise': '动静', 'hush': '捂住', 'bite': '咬', 'closes an eye': '猫闭一只眼', 'worth more': '更值钱', 'you drop it': '掉了', 'very bad': '大动静', "Your animals listen to you. Treasures don't.": '小动物听你的，宝贝可不听。',
    // sell
    'SATURDAY': '周六', '470 of 600': '470/600', 'KEPT': '留着的', 'MATCH': '火柴', 'frog: in her basket': '青蛙：关在猫篮子里', 'the bat rolled this': '蝙蝠一路抱着它，', 'all the way home': '总算带回了家',
    'KEEP:': '留着', 'every bite is 1 stronger': '每一口都多咬 1 点', 'until the run ends': '一直管到这局结束', 'SELL:': '卖掉', 'Sunday is paid tonight': '周日的账今晚就够了', 'SELL: 136': '卖 136', 'KEEP': '留着',
    // house-map
    'WEEK 2': '第二周', 'SUNDAY: 1350': '周日交 1350', 'swap': '换骰面', 'KITCHEN': '厨房', '6 stops': '共 6 间', 'Food sells double tonight.': '在这儿偷到吃的，卖双倍', 'Sunday: THE RIBBON': '周日：大丝带', 'needs two to carry': '得两只一起扛', 'GO': '去',
  };
  const has = s => Object.prototype.hasOwnProperty.call(ZH, s) ? ZH[s] : /^\d of 6$/.test(s) ? `睁 ${s[0]} 只` : (/[A-Za-z]{2}/.test(s) && (window.LEFT = window.LEFT || new Set()).add(s), s), text = Pen.text, tw = Pen.tw;
  // Chinese letters are 12 high, one more than the English ones: one step lower, so they do not touch the line above
  Pen.text = (s, x, y, c, ol, o) => { const t = has(s); return text(t, x, /[一-龥]/.test(t) && !(o && o.z > 1) ? y + 1 : y, c, ol, o) }; Pen.tw = (s, z) => tw(has(s), z);
}
