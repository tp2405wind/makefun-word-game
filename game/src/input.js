import { BOARD, FIELD } from './config.js';

export function tileBox(index, selected) {
  const { x, y, w, h, gap, lift } = BOARD.rack;
  return { x: x + index * (w + gap), y: y - (selected ? lift : 0), w, h };
}

function contains(box, x, y) {
  return x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h;
}

export function bindInput(canvas, current, act) {
  const commands = new Map([
    [' ', 'start'], ['enter', 'start'], ['backspace', 'clear'],
    ['n', 'deal'], ['p', 'pause'], ['escape', 'pause'],
  ]);
  window.addEventListener('keydown', event => {
    const key = event.key.toLowerCase();
    const number = /^[1-8]$/.test(key);
    const command = number ? 'tile' : commands.get(key);
    if (!command || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    if (!event.repeat) act(command, Number(key) - 1);
  });

  function hit(event) {
    const bounds = canvas.getBoundingClientRect();
    const x = (event.clientX - bounds.left) * FIELD.width / bounds.width;
    const y = (event.clientY - bounds.top) * FIELD.height / bounds.height;
    const world = current();
    const tile = world.rack.findIndex((_, index) => contains(tileBox(index, index === world.selected), x, y)
      || (index === world.selected && contains(tileBox(index, false), x, y)));
    return { tile, deal: contains(BOARD.deal, x, y) };
  }

  window.addEventListener('click', event => {
    const { screen } = current();
    if (screen === 'paused') return act('pause');
    if (screen !== 'play') return act('start');
    const { tile, deal } = hit(event);
    if (deal) act('deal');
    else if (tile >= 0) act('tile', tile);
  });
  canvas.addEventListener('pointermove', event => {
    const { tile, deal } = hit(event);
    canvas.style.cursor = current().screen !== 'play' || deal || tile >= 0 ? 'pointer' : 'default';
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && current().screen === 'play') act('pause');
  });
}
