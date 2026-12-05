import { BOARD, COLOR as C, EXAMPLE, FIELD, FONT, INSTRUCTIONS, RULE } from './config.js';
import { tileBox } from './input.js';

function panel(ctx, box, fill, edge, radius = 12, weight = 1) {
  ctx.beginPath();
  ctx.roundRect(box.x, box.y, box.w, box.h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  if (edge) {
    ctx.lineWidth = weight;
    ctx.strokeStyle = edge;
    ctx.stroke();
  }
}

function label(ctx, value, x, y, options = {}) {
  const { size = 18, color = C.text, weight = 500, align = 'left', width } = options;
  ctx.font = weight + ' ' + size + 'px ' + FONT;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (width) ctx.fillText(value, x, y, width);
  else ctx.fillText(value, x, y);
}

function center(ctx, value, x, y, options) {
  label(ctx, value, x, y, { ...options, align: 'center' });
}

function line(ctx, x, y, width, color = C.border) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, width, 1);
}

function backdrop(ctx) {
  ctx.fillStyle = C.background;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const glow = ctx.createRadialGradient(500, 285, 38, 500, 285, 590);
  glow.addColorStop(0, '#352619');
  glow.addColorStop(1, C.background);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 70, FIELD.width, 620);
  for (let y = 94; y < FIELD.height; y += 24) {
    for (let x = 20; x < FIELD.width; x += 24) {
      ctx.fillStyle = '#ffffff09';
      ctx.fillRect(x, y, 1, 1);
    }
  }
  line(ctx, 48, 668, 1184);
  label(ctx, '1–8  Choose tiles     ·     Backspace  Clear', 80, 687, { size: 15, color: C.muted });
  label(ctx, 'P / Esc  Pause', 1189, 687, { size: 15, color: C.muted, align: 'right' });
}

function hud(ctx, world) {
  ctx.fillStyle = '#191613';
  ctx.fillRect(0, 0, FIELD.width, BOARD.hud);
  label(ctx, 'WORDFORGE', 32, 32, { size: 25, weight: 900, color: C.amber });

  const metrics = [
    ['SCORE', world.score, 303, C.text],
    ['CHAIN', world.chain + (world.chain >= RULE.fire ? '  ·  on fire' : ''), 528,
      world.chain >= RULE.fire ? C.amber : C.text],
    ['FORGED', world.forged.size + ' / ' + RULE.goal, 795, C.text],
  ];
  const remaining = world.ticks / RULE.rate;
  const seconds = world.screen === 'win' ? Math.floor(remaining) : Math.ceil(remaining);
  const clock = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  metrics.push(['TIME LEFT', clock, 1126, seconds <= RULE.danger ? C.bad : C.text]);
  for (const [name, value, x, color] of metrics) {
    label(ctx, name, x, 18, { size: 12, weight: 800, color: C.muted });
    label(ctx, value, x, 42, { size: 25, weight: 800, color });
  }

  const track = 1 - world.ticks / (RULE.seconds * RULE.rate);
  ctx.fillStyle = C.forge;
  ctx.fillRect(0, BOARD.hud, FIELD.width, BOARD.progress);
  ctx.fillStyle = seconds <= RULE.danger ? C.bad : C.amber;
  ctx.fillRect(0, BOARD.hud, FIELD.width * track, BOARD.progress);
}

function journal(ctx, world) {
  const box = BOARD.journal;
  panel(ctx, box, C.panel, C.border);
  center(ctx, 'FORGED WORDS', box.x + box.w / 2, 107, { size: 17, weight: 850, color: C.log });
  line(ctx, box.x + 23, 107, 35);
  line(ctx, box.x + box.w - 58, 107, 35);
  line(ctx, box.x + 17, 130, box.w - 34);

  if (!world.journal.length) {
    center(ctx, 'Nothing forged yet', box.x + box.w / 2, 205, { size: 19, color: C.muted, weight: 700 });
    center(ctx, 'Your first compound', box.x + box.w / 2, 240, { size: 16, color: C.muted });
    center(ctx, 'word pays the round.', box.x + box.w / 2, 263, { size: 16, color: C.muted });
  }
  world.journal.forEach(({ number, word, points }, index) => {
    const y = 136 + index * 31;
    if (!index) panel(ctx, { x: box.x + 10, y, w: box.w - 20, h: 29 }, '#403023', null, 5);
    label(ctx, String(number).padStart(2, '0'), box.x + 18, y + 15, { size: 13, color: C.muted });
    label(ctx, word, box.x + 49, y + 15, { size: 17, weight: 800, color: index ? C.log : C.text, width: 171 });
    label(ctx, '+' + points, box.x + box.w - 16, y + 15, {
      size: 15, align: 'right', weight: 750, color: index ? C.log : C.amber,
    });
  });
}

function rack(ctx, world) {
  world.rack.forEach((tile, index) => {
    const raised = index === world.selected;
    const box = tileBox(index, raised);
    const edge = raised ? C.amber : tile.fresh ? C.fresh : C.tileBorder;
    panel(ctx, { ...box, y: box.y + 4 }, '#110e0b', null);
    panel(ctx, box, raised ? '#493423' : C.tile, edge, 9, raised ? 3 : 2);
    label(ctx, index + 1, box.x + 10, box.y + 15, { size: 13, weight: 800, color: raised ? C.amber : C.muted });
    center(ctx, tile.part, box.x + box.w / 2, box.y + 45, { size: 23, width: box.w - 14, weight: 850 });
  });
  const box = BOARD.deal;
  panel(ctx, box, '#382a1f', C.tileBorder, 9, 2);
  const middle = box.x + box.w / 2;
  center(ctx, 'NEW', middle, box.y + 18, { size: 16, weight: 850, color: C.amber });
  center(ctx, 'RACK', middle, box.y + 37, { size: 16, weight: 850, color: C.amber });
  center(ctx, '−5 seconds', middle, box.y + 60, { size: 13, color: C.muted });
}

function forge(ctx, world) {
  const box = BOARD.forge;
  const socket = BOARD.socket;
  const active = world.selected !== null;
  const pair = active ? [world.rack[world.selected].part] : world.lastPair ?? [];
  const good = !active && world.notice?.tone === 'good' && world.lastPair;
  const middle = box.y + box.h / 2;
  panel(ctx, box, C.forge, C.tileBorder, 15, 2);
  for (const [index, x] of [126, 369].entries()) {
    panel(ctx, { x, y: middle - socket.h / 2, ...socket }, C.panel, pair[index] ? C.amber : C.border);
    center(ctx, pair[index] ?? '?', x + socket.w / 2, middle, {
      size: 30, weight: 850, color: pair[index] ? C.text : C.muted,
    });
  }
  center(ctx, '+', 343, middle, { size: 26, color: C.amber });
  center(ctx, '=', 586, middle, { size: 26, color: C.amber });
  panel(ctx, { x: 612, y: middle - 48, w: 262, h: 96 }, '#251e17', good ? C.fresh : C.border);
  center(ctx, good ? world.notice.title : '???', 743, middle, {
    size: 30, width: 242, weight: 900, color: good ? C.good : C.muted,
  });
}

function feedback(ctx, world) {
  const notice = world.notice;
  if (!notice) {
    center(ctx, INSTRUCTIONS[1] + ' Order matters.', 500, 371, { size: 21, weight: 700 });
    center(ctx, EXAMPLE, 500, 407, { size: 17, color: C.muted });
  } else {
    const age = world.elapsed - notice.birth;
    ctx.save();
    ctx.globalAlpha = Math.min(1, (RULE.notice - age) / RULE.fade);
    center(ctx, notice.title, 500, 368, {
      size: 34, weight: 900, color: C[notice.tone] ?? C.amber,
    });
    center(ctx, notice.detail, 500, 410, { size: 18, color: C.log });
    ctx.restore();
  }

  world.flying.forEach(({ birth, points }, index) => {
    const travel = (world.elapsed - birth) / RULE.fly;
    ctx.save();
    ctx.globalAlpha = Math.min(1, (1 - travel) * 3);
    label(ctx, '+' + points, 862 - (world.flying.length - index - 1) * 70, 164 - travel * 64, {
      size: 24, weight: 900, color: C.amber, align: 'right',
    });
    ctx.restore();
  });
}

function modal(ctx, height, heading, color, rise = 0) {
  ctx.fillStyle = '#0c0907aa';
  ctx.fillRect(0, 70, FIELD.width, FIELD.height - 70);
  const box = { x: (FIELD.width - BOARD.modalWidth) / 2, y: (FIELD.height - height) / 2 - rise, w: BOARD.modalWidth, h: height };
  ctx.shadowColor = '#080503';
  ctx.shadowBlur = 30;
  panel(ctx, box, C.panel, C.tileBorder, 18, 2);
  ctx.shadowBlur = 0;
  center(ctx, heading, 640, box.y + 61, { size: 52, color, weight: 900 });
  line(ctx, box.x + 36, box.y + 105, box.w - 72);
  return box;
}

function prompt(ctx, text, y) {
  panel(ctx, { x: 473, y: y - 23, w: 334, h: 46 }, '#473320', C.tileBorder, 8);
  center(ctx, text, 640, y, { size: 18, weight: 800, color: C.amber });
}

function cover(ctx, world, showZero) {
  const box = modal(ctx, 430, 'WORDFORGE', C.amber, 26);
  INSTRUCTIONS.forEach((rule, index) => {
    center(ctx, rule, 640, box.y + 135 + index * 33, {
      size: 18, width: 646, color: index === 2 ? C.amber : C.text, weight: index === 2 ? 800 : 550,
    });
  });
  const best = world.best || showZero ? 'Best score  ' + world.best : 'Your first SUNLIGHT pays for the round.';
  center(ctx, best, 640, box.y + 337, { size: 17, color: C.log, weight: 700 });
  prompt(ctx, 'Press Space or click to play', box.y + 389);
}

function overlay(ctx, world) {
  if (world.screen === 'paused') {
    const box = modal(ctx, 260, 'Paused', C.amber);
    center(ctx, 'The forge will wait for you', 640, box.y + 145, { size: 23 });
    prompt(ctx, 'Press P to resume', box.y + 209);
    return;
  }

  const won = world.screen === 'win';
  const box = modal(ctx, 360, won ? 'Round complete' : "Time's up", won ? C.good : C.text);
  const forged = world.forged.size + ' / ' + RULE.goal + ' words forged';
  const seconds = Math.floor(world.ticks / RULE.rate);
  center(ctx, won ? forged + '  ·  ' + seconds + ' seconds left' : forged, 640, box.y + 136, { size: 21 });
  if (won) center(ctx, '+' + seconds * RULE.bonus + ' time bonus', 640, box.y + 166, { color: C.good });
  for (const [index, [caption, value]] of [
    ['SCORE', world.score], ['BEST CHAIN', world.bestChain], ['BEST SCORE', world.best],
  ].entries()) {
    const x = 446 + index * 194;
    center(ctx, caption, x, box.y + 217, { size: 13, color: C.muted, weight: 850 });
    center(ctx, value, x, box.y + 248, { size: 31, weight: 900 });
  }
  prompt(ctx, won ? 'Space or click to forge again' : 'Space or click to play again', box.y + 312);
}

export function render(ctx, world, showZero = false) {
  backdrop(ctx);
  hud(ctx, world);
  journal(ctx, world);
  rack(ctx, world);
  if (world.screen === 'title') {
    cover(ctx, world, showZero);
  } else {
    forge(ctx, world);
    feedback(ctx, world);
    if (world.screen !== 'play') overlay(ctx, world);
  }
}
