import { dealLayout, rackLayout, RACK_SIZE } from './config.js';

function inside(x, y, box) {
  return x >= box.x && x < box.x + box.width && y >= box.y && y < box.y + box.height;
}

export function tileBounds(index, selected) {
  return {
    ...rackLayout,
    x: rackLayout.x + index * (rackLayout.width + rackLayout.gap),
    y: rackLayout.y - (selected ? rackLayout.lift : 0),
  };
}

export function bindInput(canvas, getRound, viewport, dispatch) {
  window.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    let action;
    if (key === ' ' || key === 'enter') action = { type: 'start' };
    if (key === 'p' || key === 'escape') action = { type: 'pause' };
    if (key === 'n') action = { type: 'deal' };
    if (key === 'backspace') action = { type: 'clear' };
    if (/^[1-8]$/.test(key)) action = { type: 'tile', index: Number(key) - 1 };
    if (!action) return;
    event.preventDefault();
    if (!event.repeat) dispatch(action);
  });

  canvas.addEventListener('click', event => {
    const round = getRound();
    if (['title', 'win', 'timeout'].includes(round.screen)) {
      dispatch({ type: 'start' });
      return;
    }
    if (round.screen !== 'play') return;
    const view = viewport();
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left - view.x) / view.scale;
    const y = (event.clientY - rect.top - view.y) / view.scale;
    if (inside(x, y, dealLayout)) {
      dispatch({ type: 'deal' });
      return;
    }
    for (let index = 0; index < RACK_SIZE; index++) {
      if (inside(x, y, tileBounds(index, round.selected === index))) {
        dispatch({ type: 'tile', index });
        return;
      }
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) dispatch({ type: 'hide' });
  });
}
