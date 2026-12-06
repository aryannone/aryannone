// =====================================================================
//  The cursor team: 10 small cursors that build each section, then merge
//  into one bigger "Aryan" cursor, and split again for the next section.
//  Everything is in viewport coordinates on a fixed overlay.
// =====================================================================
const ARROW = (fill) =>
  `<svg viewBox="0 0 24 24"><path d="M3 2l7.5 19 2.7-7.8L21 10.5z" fill="${fill}" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
const COLORS = ['#ff4f1f', '#1f6bff', '#0e0e0e', '#ff4f1f', '#1f6bff', '#0e0e0e', '#ff4f1f', '#1f6bff', '#0e0e0e', '#ff4f1f'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function createSwarm(count = 10) {
  const layer = document.createElement('div');
  layer.className = 'swarm';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML =
    COLORS.slice(0, count).map((c) => `<div class="sc">${ARROW(c)}</div>`).join('') +
    `<div class="bc">${ARROW('#ff4f1f')}<span>Aryan</span></div>`;
  document.body.appendChild(layer);
  const small = [...layer.querySelectorAll('.sc')];
  const big = layer.querySelector('.bc');
  const pos = small.map(() => ({ x: innerWidth / 2, y: innerHeight / 2 }));
  let bigAt = { x: innerWidth / 2, y: innerHeight / 2 };

  const place = (el, x, y, ms) => {
    el.style.transitionDuration = `${ms}ms, 250ms`;
    el.style.transform = `translate(${x}px, ${y}px)`;
  };
  const api = {
    count,
    move(i, x, y, ms = 380) {
      pos[i] = { x, y };
      place(small[i], x, y, ms);
    },
    showSmall(on) {
      small.forEach((el) => el.classList.toggle('on', on));
    },
    showBig(x, y, { pop = false, ms = 0 } = {}) {
      bigAt = { x, y };
      place(big, x, y, ms);
      big.classList.add('on');
      if (pop) {
        big.classList.remove('pop');
        void big.offsetWidth;
        big.classList.add('pop');
      }
    },
    hideBig() {
      big.classList.remove('on');
    },
    hideAll() {
      api.showSmall(false);
      api.hideBig();
    },
    // one cursor becomes ten, fanning out a little
    split() {
      const { x, y } = big.classList.contains('on') ? bigAt : { x: innerWidth / 2, y: innerHeight / 2 };
      small.forEach((el, i) => api.move(i, x, y, 0));
      api.hideBig();
      api.showSmall(true);
      requestAnimationFrame(() =>
        small.forEach((el, i) => {
          const a = (i / count) * Math.PI * 2;
          api.move(i, x + Math.cos(a) * 26, y + Math.sin(a) * 26, 260);
        })
      );
    },
    // ten cursors fly together and become one bigger cursor
    async merge(x, y) {
      small.forEach((el, i) => api.move(i, x + (i % 3) - 1, y + (i % 2), 360));
      await sleep(360);
      api.showSmall(false);
      api.showBig(x, y, { pop: true });
    },
    // drift to a quiet spot so it never covers content
    rest(ms = 900) {
      const x = innerWidth - (innerWidth < 820 ? 64 : 120), y = innerHeight - (innerWidth < 820 ? 120 : 110);
      api.showBig(x, y, { ms });
    },
    // a blue selection box flashes where a piece gets built
    flash(rect) {
      if (!rect.width || rect.bottom < 0 || rect.top > innerHeight) return;
      const f = document.createElement('div');
      f.className = 'flash';
      f.style.cssText = `left:${rect.left - 4}px;top:${rect.top - 4}px;width:${rect.width + 8}px;height:${rect.height + 8}px`;
      layer.appendChild(f);
      setTimeout(() => f.remove(), 750);
    },
  };
  addEventListener('resize', () => big.classList.contains('on') && api.rest(0));
  return api;
}

export { sleep };
