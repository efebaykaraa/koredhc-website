<script>
  import { onMount } from 'svelte';
  import { fly, fade } from 'svelte/transition';
  import { cubicOut } from 'svelte/easing';
  import { prefersReducedMotion } from 'svelte/motion';
  import { SecondOrder, PRESETS } from './dynamics.js';
  import { folders } from './data.js';

  const BACK = 'M6 14a8 8 0 0 1 8-8h26l10 12h56a8 8 0 0 1 8 8v58a8 8 0 0 1-8 8H14a8 8 0 0 1-8-8z';
  const FRONT = 'M6 32a8 8 0 0 1 8-8h92a8 8 0 0 1 8 8v54a8 8 0 0 1-8 8H14a8 8 0 0 1-8-8z';
  let stage;
  let W = 1000, H = 640, ptr = null;
  let open = $state(-1);

  const mk = () => ({
    d: new SecondOrder(2, 0.6, 1.4, [0, 0, 1, 1]), tgt: [0, 0, 1, 1], timer: 0,
    tl: new SecondOrder(2.4, 0.55, 1.6, [0, 0]), offset: [0, 0], rendered: null, flight: null
  });
  const fNodes = folders.map(mk);
  const sNodes = folders.map((f) => f.items.map(() => { const n = mk(); n.tgt = [0, 0, 0, 0]; n.d.reset([0, 0, 0, 0]); return n; }));
  const fEls = [], sEls = folders.map(() => []);

  const preset = (k) => (prefersReducedMotion.current ? PRESETS.calm : PRESETS[k]);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const wide = () => W >= 760;
  const home = (i) => wide()
    ? [(i - 1.5) * Math.min(W / 4.2, 250), 30]
    : [(i % 2 ? 1 : -1) * W * 0.24, (i < 2 ? -1 : 1) * H * 0.2 + 10];

  function go(n, tgt, p, delay = 0) {
    clearTimeout(n.timer);
    n.flight = null;
    const apply = () => {
      n.d.set(...preset(p));
      n.tgt = tgt;
    };
    delay && !prefersReducedMotion.current ? (n.timer = setTimeout(apply, delay)) : apply();
  }

  function flee(n, target) {
    clearTimeout(n.timer);
    n.flight = { from: [...(n.rendered ?? n.d.y)], elapsed: 0 };
    n.tgt = target;
    n.offset = [0, 0];
  }

  function step(n, dt) {
    if (!n.flight) return n.d.update(dt, n.tgt);
    n.flight.elapsed += dt;
    const duration = prefersReducedMotion.current ? 0.15 : 0.55;
    const progress = cubicOut(Math.min(n.flight.elapsed / duration, 1));
    const position = n.flight.from.map((value, i) => value + (n.tgt[i] - value) * progress);
    n.d.reset(position);
    if (progress === 1) n.flight = null;
    return position;
  }

  function layout() {
    folders.forEach((f, i) => {
      const h = home(i);
      if (open < 0) go(fNodes[i], [h[0], h[1], 1, 1], 'home');
      else if (i === open) go(fNodes[i], [0, 0, 1.12, 1], 'burst');
      else {
        const l = Math.hypot(h[0], h[1]) || 1;
        flee(fNodes[i], [(h[0] / l) * (W / 2 + 90), (h[1] / l) * (H / 2 + 90), 0.55, 0]);
      }
      const n = f.items.length;
      f.items.forEach((_, k) => {
        if (i === open) {
          const a = ((-90 + (n === 2 ? 90 : 0) + (k * 360) / n) * Math.PI) / 180;
          const rx = wide() ? Math.min(W * 0.34, 330) : W * 0.32, ry = wide() ? Math.min(H * 0.34, 215) : H * 0.3;
          go(sNodes[i][k], [clamp(Math.cos(a) * rx, -(W / 2 - 80), W / 2 - 80), clamp(Math.sin(a) * ry, -(H / 2 - 50), H / 2 - 50), 1, 1], 'burst', 120 + k * 70);
        } else go(sNodes[i][k], [h[0], h[1], 0, 0], 'retract');
      });
    });
  }

  function toggle(i) {
    if (open === i) return close();
    if (open < 0) { const p = fNodes[i].rendered ?? fNodes[i].d.y; sNodes[i].forEach((n) => n.d.reset([p[0], p[1], 0, 0])); }
    open = i; layout();
  }
  function close() { open = -1; layout(); }

  function write(el, n, x, y, s, o, dt, pullStrength, reach) {
    if (!el) return;
    let rx = 0, ry = 0, offsetX = 0, offsetY = 0;
    if (ptr && pullStrength && !prefersReducedMotion.current) {
      const dx = ptr[0] - x, dy = ptr[1] - y;
      const distance = Math.hypot(dx, dy);
      const k = clamp(1 - distance / reach, 0, 1);
      ry = clamp(dx / 150, -1, 1) * k * 18; rx = -clamp(dy / 150, -1, 1) * k * 18;
      const pull = pullStrength * k;
      offsetX = dx * pull;
      offsetY = dy * pull;
    }
    const blend = 1 - Math.exp(-dt * 11);
    n.offset[0] += (offsetX - n.offset[0]) * blend;
    n.offset[1] += (offsetY - n.offset[1]) * blend;
    x += n.offset[0];
    y += n.offset[1];
    n.rendered = [x, y, s, o];
    el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${Math.max(0, s)})`;
    el.style.opacity = clamp(o, 0, 1);
    const [a, b] = n.tl.update(dt, [rx, ry]);
    if (el.firstElementChild) el.firstElementChild.style.transform = `perspective(700px) rotateX(${a}deg) rotateY(${b}deg)`;
  }

  onMount(() => {
    const ro = new ResizeObserver(() => { W = stage.clientWidth; H = stage.clientHeight; layout(); });
    ro.observe(stage);
    let raf, last = performance.now();
    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 1 / 30); last = now;
      const t = now / 1000;
      const idle = open < 0;
      const reach = idle ? 420 : 620;
      fNodes.forEach((n, i) => {
        const [x, y, s, o] = step(n, dt);
        const bob = idle && !prefersReducedMotion.current ? Math.sin(t * 1.1 + i * 1.7) * 4 : 0;
        const pull = idle ? 0.23 : i === open ? 0.1 : 0;
        write(fEls[i], n, x, y + bob, s, o, dt, pull, reach);
      });
      sNodes.forEach((row, i) => row.forEach((n, k) => {
        const [x, y, s, o] = n.d.update(dt, n.tgt);
        write(sEls[i][k], n, x, y, s, o, dt, i === open ? 0.065 : 0, reach);
      }));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      sNodes.flat().forEach((n) => clearTimeout(n.timer));
    };
  });
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && close()} />

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="stage" bind:this={stage} onclick={(e) => e.target === stage && close()}
  onpointermove={(e) => {
    if (e.pointerType === 'touch') return;
    const r = stage.getBoundingClientRect();
    ptr = [e.clientX - r.left - W / 2, e.clientY - r.top - H / 2];
  }}
  onpointerleave={() => (ptr = null)}>
  {#each folders as f, i}
    <button class="fold" class:away={open >= 0 && open !== i} style="--c:{f.color}" bind:this={fEls[i]}
      aria-expanded={open === i} onclick={() => toggle(i)}>
      <div class="tilt">
        <div class="ico">
          <svg viewBox="0 0 120 96" aria-hidden="true">
            <defs>
              <clipPath id="cp{i}"><path d={FRONT} /></clipPath>
              <linearGradient id="sg{i}"><stop offset="0" stop-color="#fff" stop-opacity="0" /><stop offset=".5" stop-color="#fff" stop-opacity=".7" /><stop offset="1" stop-color="#fff" stop-opacity="0" /></linearGradient>
            </defs>
            <path class="back" d={BACK} />
            <path class="front" d={FRONT} />
            <g clip-path="url(#cp{i})"><rect class="shine" x="-50" y="20" width="36" height="90" fill="url(#sg{i})" transform="skewX(-20)" style="animation-delay:{i * 1.1}s" /></g>
          </svg>
          <svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{@html f.icon}</svg>
        </div>
        <span class="lbl"><b>{f.title}</b><small>{f.items.length} dosya</small></span>
      </div>
    </button>
    {#each f.items as it, k}
      <a class="sub" class:live={open === i} style="--c:{f.color}" bind:this={sEls[i][k]} href={it.href}
        target="_blank" rel="noopener" tabindex={open === i ? 0 : -1} aria-hidden={open !== i}>
        <div class="tilt"><i>{String(k + 1).padStart(2, '0')}</i>{it.title}</div>
      </a>
    {/each}
  {/each}

  {#key open}
    {#if open >= 0}
      <p class="cap" in:fly={{ y: 14, duration: 450, easing: cubicOut }} out:fade={{ duration: 120 }}>{folders[open].desc}<span> · Esc ile kapat</span></p>
    {/if}
  {/key}
</div>

<style>
  .stage { position: relative; height: clamp(560px, 80vh, 740px); overflow: hidden; }
  .fold, .sub { position: absolute; left: 50%; top: 50%; will-change: transform, opacity; }
  .fold { width: 9.6rem; background: none; border: 0; color: #fff; cursor: pointer; font: inherit; padding: 0; }
  .fold.away { pointer-events: none; }
  .tilt { display: grid; justify-items: center; gap: .6rem; will-change: transform; }
  .ico { position: relative; width: 100%; }
  svg { display: block; width: 100%; filter: drop-shadow(0 .9rem 1rem rgba(0,0,0,.4)); }
  .back { fill: #e4cfa4; } .front { fill: #fff3dc; }
  .shine { animation: sweep 4.2s ease-in-out infinite; }
  @keyframes sweep { 0%, 55% { translate: 0 0; } 100% { translate: 200px 0; } }
  .glyph { position: absolute; left: 50%; top: 44%; width: 2.7rem; translate: -50% 0; color: var(--c); filter: none; }
  .lbl { display: grid; font-family: var(--display); text-align: center; }
  .lbl b { font-size: 1.15rem; font-weight: 700; letter-spacing: .02em; line-height: 1.1; }
  .lbl small { opacity: .75; font: 600 .7rem var(--sans); letter-spacing: .14em; text-transform: uppercase; margin-top: .2rem; }
  .sub { width: 9.2rem; text-decoration: none; pointer-events: none; color: #2a1014; }
  .sub .tilt { position: relative; overflow: hidden; display: block; padding: .8rem .9rem .85rem; background: #fff3dc; border-top: 4px solid var(--c);
    border-radius: 3px; font: 700 1.02rem/1.15 var(--display); letter-spacing: .02em; box-shadow: 0 .8rem 1.6rem rgba(0,0,0,.4); }
  .sub .tilt::after { content: ''; position: absolute; top: 0; bottom: 0; left: -70%; width: 60%; pointer-events: none; transform: skewX(-20deg);
    background: linear-gradient(90deg, transparent, rgba(255,255,255,.85), transparent); animation: glide 4.5s ease-in-out infinite; }
  @keyframes glide { 0%, 55% { translate: 0; } 100% { translate: 420%; } }
  .sub.live { pointer-events: auto; } .sub.live:hover .tilt { outline: 2px solid var(--gold); }
  .sub i { display: block; font: 700 .68rem var(--sans); color: var(--c); letter-spacing: .16em; margin-bottom: .25rem; font-style: normal; }
  .cap { position: absolute; left: 50%; bottom: 1.4rem; translate: -50% 0; margin: 0; width: min(92%, 34rem); text-align: center; color: #fff; font: .95rem/1.5 var(--sans); }
  .cap span { opacity: .6; }
  @media (max-width: 759px) { .fold { width: 7.6rem; } .glyph { width: 2.1rem; } .sub { width: 7.8rem; } .sub .tilt { font-size: .92rem; } }
</style>
