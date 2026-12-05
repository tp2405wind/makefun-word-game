import {
  BANNER_FADE, BANNER_SECONDS, colors as c, dealLayout, FIRE_CHAIN, FLOAT_SECONDS,
  FONT, forgeLayout, HEIGHT, HZ, journalLayout, ROUND_SECONDS, TARGET, WARNING_SECONDS, WIDTH,
} from './config.js';
import { tileBounds } from './input.js';

const example = 'SUN + LIGHT = SUNLIGHT   /   LIGHT + SUN = no word. Order matters.';
const controls = 'Click two tiles — or press 1–8 — to fuse them.';
const rules = [
  'Two word parts go into the forge. One real word comes out.',
  controls,
  example,
  'Longer words pay more; a miss breaks your chain.',
  'No pair in sight? Press N (or NEW RACK) for fresh parts, minus 5 seconds.',
  'Forge 12 words in 90 seconds to win the round.',
];

function label(ctx, value, x, y, options = {}) {
  const { size = 22, color = c.text, weight = 600, align = 'center', spacing = 0, maxWidth } = options;
  ctx.font = weight + ' ' + size + 'px ' + FONT;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.letterSpacing = spacing + 'px';
  if (maxWidth) ctx.fillText(value, x, y, maxWidth);
  else ctx.fillText(value, x, y);
}

function box(ctx, x, y, width, height, fill, stroke, radius = 12, lineWidth = 1) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function line(ctx, x, y, toX, toY, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(toX, toY);
  ctx.stroke();
}

function gradient(ctx, y, height, top, bottom) {
  const fill = ctx.createLinearGradient(0, y, 0, y + height);
  fill.addColorStop(0, top);
  fill.addColorStop(1, bottom);
  return fill;
}

function rivets(ctx, x, y, width, height) {
  for (const dx of [12, width - 12]) {
    for (const dy of [12, height - 12]) {
      ctx.beginPath();
      ctx.arc(x + dx, y + dy, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = c.tileBorder;
      ctx.fill();
    }
  }
}

function drawBackdrop(ctx) {
  ctx.fillStyle = c.background;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  const glow = ctx.createRadialGradient(500, 248, 18, 500, 248, 590);
  glow.addColorStop(0, 'rgba(255, 145, 48, 0.105)');
  glow.addColorStop(1, 'rgba(255, 145, 48, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  for (let y = 87; y < HEIGHT; y += 17) {
    for (let x = 11 + (y % 2) * 8; x < WIDTH; x += 17) {
      ctx.fillStyle = 'rgba(203, 185, 143, 0.075)';
      ctx.fillRect(x, y, 1, 1);
    }
  }
}

function clockText(seconds) {
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}

function drawHud(ctx, round) {
  ctx.fillStyle = '#191612';
  ctx.fillRect(0, 0, WIDTH, 64);
  label(ctx, 'WORDFORGE', 39, 33, { size: 26, weight: 900, color: c.amber, align: 'left', spacing: 2 });
  const seconds = round.screen === 'win' ? Math.floor(round.ticks / HZ) : Math.ceil(round.ticks / HZ);
  const score = round.screen === 'title' ? ['BEST SCORE', round.best] : ['SCORE', round.score];
  const stats = [
    [...score, 404, c.text],
    ['CHAIN', round.chain >= FIRE_CHAIN ? round.chain + '  on fire' : round.chain, 594, round.chain >= FIRE_CHAIN ? c.amber : c.text],
    ['FORGED', round.log.length + ' / ' + TARGET, 820, c.text],
    ['TIME LEFT', clockText(seconds), 1164, seconds <= WARNING_SECONDS ? c.bad : c.text],
  ];
  for (const [name, value, x, color] of stats) {
    label(ctx, name, x, 16, { size: 12, color: c.muted, spacing: 2, weight: 800 });
    label(ctx, String(value), x, 42, { size: 25, color, weight: 800 });
  }
  ctx.fillStyle = c.border;
  ctx.fillRect(0, 64, WIDTH, 6);
  ctx.fillStyle = seconds <= WARNING_SECONDS ? c.bad : c.amber;
  ctx.fillRect(0, 64, WIDTH * (1 - round.ticks / (HZ * ROUND_SECONDS)), 6);
}

function drawJournal(ctx, round) {
  const { x, y, width, height } = journalLayout;
  box(ctx, x, y, width, height, c.panel, c.border);
  label(ctx, 'FORGED WORDS', x + width / 2, y + 31, { size: 17, weight: 850, spacing: 2, color: c.journal });
  line(ctx, x + 16, y + 31, x + 52, y + 31, c.tileBorder);
  line(ctx, x + width - 52, y + 31, x + width - 16, y + 31, c.tileBorder);
  line(ctx, x + 15, y + 54, x + width - 15, y + 54, c.border);
  if (!round.log.length) {
    ['Nothing forged yet', 'Your first compound', 'word pays the round.'].forEach((text, index) => {
      label(ctx, text, x + width / 2, y + 120 + index * 27, { size: index ? 18 : 20, color: c.muted });
    });
    return;
  }

  round.log.forEach(({ word, points, number }, index) => {
    const row = y + 75 + index * 32;
    const color = index === 0 ? c.text : c.journal;
    if (index === 0) box(ctx, x + 9, row - 14, width - 18, 28, c.forge, null, 6);
    label(ctx, String(number).padStart(2, '0'), x + 16, row, { size: 14, color: c.muted, align: 'left' });
    label(ctx, word, x + 48, row, { size: 18, weight: 800, color, align: 'left', maxWidth: 165 });
    label(ctx, '+' + points, x + width - 15, row, { size: 17, color: index ? c.journal : c.good, align: 'right' });
  });
}

function drawRack(ctx, round) {
  line(ctx, 89, 653, 1199, 653, c.border);
  for (const [index, tile] of round.rack.entries()) {
    const selected = round.selected === index;
    const { x, y, width, height } = tileBounds(index, selected);
    const edge = selected ? c.amber : tile.fresh ? c.fresh : c.tileBorder;
    box(ctx, x, y + 5, width, height, '#110e0c', null);
    box(ctx, x, y, width, height, gradient(ctx, y, height, '#3b3228', c.tile), edge, 10, selected ? 3 : 2);
    line(ctx, x + 13, y + height - 9, x + width - 13, y + height - 9, edge);
    label(ctx, String(index + 1), x + 13, y + 16, { size: 13, align: 'left', color: selected ? c.amber : c.muted });
    label(ctx, tile.part, x + width / 2, y + 42, { size: 23, weight: 850, maxWidth: width - 13 });
  }
  const deal = dealLayout;
  box(ctx, deal.x, deal.y, deal.width, deal.height, c.forge, c.tileBorder, 10, 2);
  label(ctx, 'NEW', deal.x + 59, deal.y + 18, { size: 16, spacing: 1.5, weight: 850, color: c.amber });
  label(ctx, 'RACK', deal.x + 59, deal.y + 37, { size: 16, spacing: 1.5, weight: 850, color: c.amber });
  label(ctx, '−5 sec', deal.x + 59, deal.y + 59, { size: 15, color: c.muted });
  label(ctx, 'P / ESC  Pause', 89, 677, { size: 15, color: c.muted, align: 'left' });
  label(ctx, 'BACKSPACE  Clear selection', 1199, 677, { size: 15, color: c.muted, align: 'right' });
}

function drawForge(ctx, round) {
  const { x, y, width, height } = forgeLayout;
  box(ctx, x, y + 7, width, height, '#120e0b', null, 18);
  box(ctx, x, y, width, height, gradient(ctx, y, height, c.forge, '#272018'), c.tileBorder, 18, 2);
  rivets(ctx, x, y, width, height);

  const first = round.selected !== null ? round.rack[round.selected].part : round.attempted?.[0];
  const second = round.attempted?.[1];
  const good = round.banner?.kind === 'good';
  const slots = [[125, first, 'FIRST'], [374, second, 'SECOND']];
  for (const [left, part, caption] of slots) {
    box(ctx, left, 202, 190, 96, '#201a15', part ? c.amber : c.border, 10);
    label(ctx, caption, left + 95, 221, { size: 12, spacing: 2, color: c.muted });
    label(ctx, part ?? '?', left + 95, 260, { size: 34, color: part ? c.text : c.muted, weight: 850 });
  }

  label(ctx, '+', 345, 251, { size: 32, color: c.amber });
  label(ctx, '=', 595, 250, { size: 32, color: c.amber });
  box(ctx, 625, 202, 250, 96, good ? '#253126' : '#201a15', good ? c.fresh : c.border, 10);
  label(ctx, 'RESULT', 750, 221, { size: 12, spacing: 2, color: c.muted });
  label(ctx, good ? round.banner.title : '???', 750, 260, { size: 31, color: good ? c.good : c.muted, weight: 900, maxWidth: 228 });

  if (round.banner) {
    const { title, detail, kind, tick } = round.banner;
    const age = (round.played - tick) / HZ;
    ctx.save();
    ctx.globalAlpha = Math.min(1, Math.max(0, (BANNER_SECONDS - age) / BANNER_FADE));
    const color = kind === 'good' || kind === 'win' ? c.good : kind === 'bad' ? c.bad : c.amber;
    label(ctx, title, 500, 369, { size: 38, weight: 900, color });
    label(ctx, detail, 500, 410, { size: 20, color: c.text });
    ctx.restore();
  } else {
    label(ctx, controls + ' Order matters.', 500, 371, { size: 22 });
    label(ctx, example, 500, 410, { size: 19, color: c.journal });
  }

  for (const item of round.floats) {
    const progress = (round.played - item.tick) / (HZ * FLOAT_SECONDS);
    const y = 164 - progress * 69;
    ctx.save();
    ctx.globalAlpha = Math.min(1, (1 - progress) * 2);
    box(ctx, 695, y - 19, 110, 38, '#263528', c.fresh, 19);
    label(ctx, '+' + item.points, 750, y, { size: 24, weight: 900, color: c.good });
    ctx.restore();
  }
}

function panel(ctx, y, height) {
  ctx.fillStyle = 'rgba(10, 8, 6, 0.58)';
  ctx.fillRect(0, 70, WIDTH, HEIGHT - 70);
  box(ctx, 290, y + 8, 700, height, '#100d0b', null, 18);
  box(ctx, 290, y, 700, height, gradient(ctx, y, height, '#30271e', c.panel), c.tileBorder, 18, 2);
  line(ctx, 321, y + 14, 959, y + 14, c.border);
  rivets(ctx, 290, y, 700, height);
}

function prompt(ctx, text, y) {
  box(ctx, 425, y - 22, 430, 44, c.amber, null, 8);
  label(ctx, text, 640, y, { size: 20, weight: 850, color: c.background });
}

function drawTitle(ctx, round) {
  panel(ctx, 104, 425);
  label(ctx, 'WORDFORGE', 640, 165, { size: 59, weight: 950, color: c.amber, spacing: 4 });
  for (const [index, text] of rules.entries()) {
    const y = 230 + index * 33;
    if (index === 2) box(ctx, 316, y - 14, 648, 28, '#211a14', c.border, 6);
    label(ctx, text, 640, y, {
      size: 18, weight: index === 2 ? 780 : 600,
      color: index === 2 ? c.amber : c.text,
    });
  }
  label(ctx, round.best ? 'Best score  ' + round.best : 'Your first SUNLIGHT pays for the round.', 640, 437,
    { size: 18, color: c.journal });
  prompt(ctx, 'Press Space or click to play', 484);
}

function drawOverlay(ctx, round) {
  panel(ctx, 139, 385);
  const paused = round.screen === 'pause';
  const won = round.screen === 'win';
  const title = paused ? 'Paused' : won ? 'Round complete' : "Time’s up";
  label(ctx, title, 640, 210, { size: 55, weight: 900, color: won ? c.good : c.amber });
  if (paused) {
    label(ctx, 'The forge will wait for you', 640, 291, { size: 26 });
    prompt(ctx, 'Press P or Escape to resume', 454);
    return;
  }

  const time = Math.floor(round.ticks / HZ);
  const summary = won ? '12 / 12 words forged  ·  ' + time + ' seconds left' : round.log.length + ' / 12 words forged';
  label(ctx, summary, 640, 276, { size: 24 });
  if (won) label(ctx, '+' + round.bonus + ' time bonus', 640, 312, { size: 20, color: c.good });
  const stats = [['SCORE', round.score], ['BEST CHAIN', round.bestChain], ['BEST SCORE', round.best]];
  for (const [index, [caption, value]] of stats.entries()) {
    const x = 452 + index * 188;
    label(ctx, caption, x, 362, { size: 14, color: c.muted, spacing: 1.5 });
    label(ctx, String(value), x, 398, { size: 32, weight: 850 });
  }
  prompt(ctx, won ? 'Press Space or click to forge again' : 'Press Space or click to play again', 475);
}

export function draw(ctx, round) {
  drawBackdrop(ctx);
  drawHud(ctx, round);
  drawJournal(ctx, round);
  if (round.screen === 'play' || round.screen === 'pause') drawForge(ctx, round);
  drawRack(ctx, round);
  if (round.screen === 'title') drawTitle(ctx, round);
  else if (round.screen !== 'play') drawOverlay(ctx, round);
}
