import { clamp, ease, mix, seg } from './math';
import { createParticles, type ShapeName, type View } from './particles';

type Range = { a: number; l: number; h: number };
/** A shape holds still from y0 to y1, then travels with the page towards the next one. */
type Key = View & { n: ShapeName; y0: number; y1: number; turn: 'spin' | 'face' | 'dolly' };

const INTRO_MS = 1500;
/** Share of one project's scroll length given to the 3D "Projects" title. */
const TITLE = 1.1;
const LOADER_MIN_MS = 1400;
const LOADER_MAX_MS = 2500;

const pageTop = (el: HTMLElement | null) => {
  let y = 0;
  for (; el; el = el.offsetParent as HTMLElement | null) y += el.offsetTop;
  return y;
};
const pageLeft = (el: HTMLElement | null) => {
  let x = 0;
  for (; el; el = el.offsetParent as HTMLElement | null) x += el.offsetLeft;
  return x;
};

/** Drives every scroll scene. Returns a function that removes it. */
export function createFilm(host: HTMLElement, onReady: () => void) {
  const page = document.documentElement;
  const one = <T extends HTMLElement = HTMLElement>(s: string) => host.querySelector<T>(s)!;
  const all = (s: string) => [...host.querySelectorAll<HTMLElement>(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const isStill = () => reduced.matches || location.search === '?still';

  const el = { hero: one('#hero'), about: one('#about'), films: one('#films'), pin: one('#hero .pin'), shot: one('#heroShot'), name: one('#name'), me: one<HTMLImageElement>('#me'), cap: one('#cap'), line: one('#line'), title: one('#line h2'), count: one('#count'), reel: one('#reelTitle'), word: one('#reelTitle h2'), prog: one('#prog') };
  const words = all('#words span');
  const films = all('.film').map((root) => ({ root, screen: root.querySelector<HTMLElement>('.scr')!, text: root.querySelector<HTMLElement>('.txt')! }));
  const tilts = all('.tl').map((root) => ({ root, y: 0, t: -1 }));
  const stages = all('.stage');
  const cloud = createParticles(one<HTMLCanvasElement>('#gl'));

  let vh = 1, width = 0, max = 1;
  let hero: Range, about: Range, reel: Range;
  let keys: Key[] = [];
  let cur = scrollY, running = false, started = false, dead = false;
  let intro = 0, prev = 0, active = -1, raf = 0;

  const range = (e: HTMLElement): Range => ({ a: e.offsetTop, l: e.offsetHeight - vh, h: e.offsetHeight });
  const near = (r: Range, y: number) => y > r.a - vh && y < r.a + r.h;
  const style = (e: HTMLElement, opacity: number, transform?: string) => {
    e.style.opacity = String(opacity);
    if (transform !== undefined) e.style.transform = transform;
  };

  function measure() {
    vh = el.pin.offsetHeight;
    width = innerWidth;
    max = Math.max(1, page.scrollHeight - innerHeight);
    hero = range(el.hero);
    about = range(el.about);
    reel = range(el.films);
    tilts.forEach((t) => { t.y = pageTop(t.root); t.t = -1; });
    if (!cloud || isStill()) return;

    cloud.resize();
    const big = width >= 900;
    const H = cloud.height;
    const asp = cloud.width / H;
    const titleEnd = (reel.l * TITLE) / (films.length - 0.35 + TITLE);
    const at = (part: number) => 1 - (part * 2 * vh) / H;
    keys = [
      { n: 'halo', y0: 0, y1: hero.a + hero.l * 0.42, s: big ? 0.8 : 0.62, al: 0.95, ox: 0, oy: at(0.42), rx: 0.12, ry: 0, turn: 'spin' },
      { n: 'emblem', y0: hero.a + hero.l * 0.74, y1: hero.a + hero.l, s: Math.min(0.5, asp * 0.62), al: 0.2, ox: 0, oy: at(0.5), rx: 0, ry: 0, turn: 'face' },
      { n: 'net', y0: about.a + about.l * 0.12, y1: about.a + about.l, s: big ? 0.5 : Math.min(0.36, asp * 0.7), al: 1, ox: big ? 0.72 : 0, oy: at(big ? 0.5 : 0.31), rx: 0.2, ry: 0, turn: 'spin' },
      { n: 'deck', y0: reel.a, y1: reel.a + titleEnd * 0.45, s: big ? 0.62 : Math.min(0.4, asp * 0.66), al: 1, ox: 0, oy: at(big ? 0.33 : 0.36), rx: 0.14, ry: 0, turn: 'face' },
      { n: 'floor', y0: reel.a + titleEnd, y1: reel.a + reel.l, s: 0.8, al: 0.62, ox: 0, oy: at(0.86), rx: 0.32, ry: 0, turn: 'dolly' },
      ...stages.map((stage): Key => {
        const n = stage.dataset.shape as ShapeName;
        const h = stage.offsetHeight;
        const y = pageTop(stage) + (big ? 0 : h / 2) - vh / 2;
        const wide = n !== 'helix';
        return { n, y0: y, y1: y, s: Math.min((h / H) * (wide ? 0.95 : 0.7), asp * (n === 'cap' ? 0.6 : 0.8)), al: 1, ox: ((pageLeft(stage) + stage.offsetWidth / 2) / width) * 2 - 1, oy: at(0.5), rx: n === 'cap' ? 0.42 : 0.18, ry: 0, turn: 'spin' };
      }),
    ];
  }

  function drawCloud(y: number) {
    if (!cloud || !keys.length) return;
    let i = 0;
    while (i < keys.length - 2 && y > keys[i + 1].y0) i++;
    const a = keys[i];
    const b = keys[i + 1];
    const m = ease(seg((y - a.y1) / Math.max(1, b.y0 - a.y1), 0.12, 0.88));
    const px = 2 / cloud.height;
    const angle = (k: Key) => (k.turn === 'face' ? Math.sin((y - k.y0) * 0.0022) * 0.5 : k.turn === 'dolly' ? Math.sin(((y - k.y0) / reel.l) * 9) * 0.22 : y * 0.0011);
    const past = y > a.y1 ? (y - a.y1) * px : 0;
    const ahead = y < b.y0 ? (b.y0 - y) * px : y > b.y1 ? (b.y1 - y) * px : 0;
    const view: View = {
      s: mix(a.s, b.s, m),
      al: mix(a.al, b.al, m) * (1 - 0.86 * Math.sin(m * Math.PI) ** 0.35), // dim while flying behind text
      ox: mix(a.ox, b.ox, m),
      oy: mix(a.oy + past, b.oy - ahead, m),
      rx: mix(a.rx, b.rx, m),
      ry: mix(angle(a), angle(b), m),
    };
    if (i === 0) {
      view.s *= 1 + seg(y, 0, a.y1) * 0.9 * (1 - m);
      if (intro < 1 && m === 0) {
        const t = ease(intro);
        cloud.draw('emblem', 'halo', t, { ...view, s: mix(Math.min(0.5, (cloud.width / cloud.height) * 0.62), view.s, t), ry: view.ry - (1 - t) * 0.7 });
        return;
      }
    }
    cloud.draw(a.n, b.n, m, view);
  }

  function draw(y: number) {
    el.prog.style.transform = `scaleX(${clamp(y / max)})`;
    drawCloud(y);

    if (near(hero, y)) {
      const p = clamp((y - hero.a) / hero.l);
      const zoom = seg(p, 0, 0.6);
      const title = ease(seg(p, 0.58, 0.8));
      const shot = 1 - ease(seg(p, 0.34, 0.58));
      const cap = 1 - seg(p, 0, 0.15);
      el.me.style.transform = `translate3d(-50%,0,0) scale(${1 + zoom * 0.6})`;
      el.name.style.transform = `translate3d(0,${-zoom * vh * 0.09}px,0) scale(${1 - zoom * 0.06})`;
      style(el.shot, shot);
      el.shot.style.visibility = shot ? 'visible' : 'hidden';
      style(el.cap, cap);
      el.cap.style.visibility = cap && shot ? 'visible' : 'hidden';
      style(el.line, title);
      el.title.style.transform = `perspective(900px) translate3d(0,0,${(1 - title) * -260}px) rotateX(${(1 - title) * 24}deg)`;
    }

    if (near(about, y)) {
      const p = seg((y - about.a) / about.l, 0.04, 0.82) * (words.length + 3);
      words.forEach((w, i) => { w.style.opacity = String(0.14 + 0.86 * seg(p, i, i + 3)); });
    }

    if (near(reel, y)) {
      const n = films.length;
      const x = clamp((y - reel.a) / reel.l) * (n - 0.35 + TITLE) - TITLE;
      const intoTitle = ease(seg(y, reel.a - vh * 0.75, reel.a));
      const through = ease(seg(x, -TITLE * 0.62, -0.16));
      style(el.reel, intoTitle * (1 - seg(x, -0.42, -0.16)));
      el.reel.style.visibility = x < -0.15 ? 'visible' : 'hidden';
      el.word.style.transform = `translate3d(0,${(1 - intoTitle) * 60}px,${through * 620 - (1 - intoTitle) * 300}px) rotateX(${(1 - intoTitle) * 50 - 8}deg) rotateY(${mix(-26, 14, seg(x, -TITLE, -0.3)) * (1 - through)}deg)`;
      el.count.style.opacity = String(seg(x, -0.1, 0));
      films.forEach(({ root, screen, text }, i) => {
        const r = x - i;
        const last = i === n - 1;
        const on = r > -0.3 && (r < 1.07 || last);
        root.style.visibility = on ? 'visible' : 'hidden';
        if (!on) return;
        const rise = ease(seg(r, -0.28, 0.06));
        const leave = last ? 0 : ease(seg(r, 0.74, 1));
        const textIn = ease(seg(r, -0.14, 0.08));
        const textOut = last ? 0 : ease(seg(r, 0.68, 0.84));
        const orbit = (seg(r, 0, 0.8) - 0.5) * (width < 900 ? 14 : 20) * rise * (1 - leave);
        style(screen, seg(r, -0.28, -0.14) * (1 - leave * 0.75), `translate3d(0,${(1 - rise) * vh * 0.36}px,${-leave * 160}px) rotateX(${(1 - rise) * 46 + 3}deg) rotateY(${orbit}deg)`);
        style(text, Math.min(textIn, 1 - textOut), `translate3d(0,${(1 - textIn) * 36 - textOut * 26}px,0)`);
      });
      const now = clamp(Math.floor(x + 0.12), 0, n - 1);
      if (now !== active) {
        active = now;
        el.count.textContent = `${now + 1} of ${n}`;
      }
    }

    for (const tilt of tilts) {
      const t = ease(seg(y + vh - tilt.y, vh * 0.03, vh * 0.3));
      if (t === tilt.t) continue;
      tilt.t = t;
      style(tilt.root, t, t === 1 ? 'none' : `perspective(800px) translate3d(0,${(1 - t) * 34}px,0) rotateX(${(t - 1) * 38}deg)`);
    }
  }

  /** Eases towards the real scroll position at the same speed on 60, 90, 120 and 144 Hz screens. */
  function tick(now: number) {
    const dt = Math.min(50, prev ? now - prev : 16);
    prev = now;
    const d = scrollY - cur;
    cur = Math.abs(d) > vh * 2.5 ? scrollY : cur + d * (1 - Math.exp(-dt * 0.0105));
    if (started && intro < 1) intro = Math.min(1, intro + dt / INTRO_MS);
    if (Math.abs(scrollY - cur) < 0.3 && (!started || intro === 1)) {
      cur = scrollY;
      running = false;
    }
    draw(cur);
    if (running) raf = requestAnimationFrame(tick);
  }
  const kick = () => {
    if (running || dead || isStill()) return;
    running = true;
    prev = 0;
    raf = requestAnimationFrame(tick);
  };

  function applyMode() {
    page.classList.toggle('still', isStill());
    if (isStill()) {
      [el.me, el.name, el.cap, el.shot, el.line, el.title, el.reel, el.word, el.count, ...words, ...films.flatMap((f) => [f.root, f.screen, f.text]), ...tilts.map((t) => t.root)].forEach((e) => {
        e.style.transform = e.style.opacity = e.style.visibility = '';
      });
    }
    measure();
    if (!isStill()) {
      cur = scrollY;
      draw(cur);
    }
  }

  const onResize = () => { if (innerWidth !== width) { measure(); kick(); } };
  const watcher = new ResizeObserver(() => { if (page.scrollHeight - innerHeight !== max) { measure(); kick(); } });
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', onResize);
  reduced.addEventListener('change', applyMode);
  watcher.observe(document.body);
  const paint = () => {
    if (cloud) cloud.light = page.classList.contains('light');
    if (!isStill()) draw(cur);
  };
  const themes = new MutationObserver(paint);
  applyMode();
  paint();
  themes.observe(page, { attributeFilter: ['class'] });

  const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
  const assets = Promise.all([el.me.decode().catch(() => undefined), document.fonts.ready]);
  Promise.all([wait(LOADER_MIN_MS), Promise.race([assets, wait(LOADER_MAX_MS)])]).then(() => {
    if (dead) return;
    measure();
    started = true;
    onReady();
    kick();
  });

  return () => {
    dead = true;
    cancelAnimationFrame(raf);
    removeEventListener('scroll', kick);
    removeEventListener('resize', onResize);
    reduced.removeEventListener('change', applyMode);
    watcher.disconnect();
    themes.disconnect();
    cloud?.destroy();
  };
}
