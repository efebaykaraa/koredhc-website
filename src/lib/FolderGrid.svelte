<script>
  import { onMount } from 'svelte';
  import { prefersReducedMotion } from 'svelte/motion';
  import { Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, WebGLRenderer } from 'three';

  let { ready = $bindable(false), glowIntensity = 1, distortionIntensity = 1 } = $props();
  let canvas, invalidate;
  const glow = { value: 1 };
  const distortion = { value: 1 };

  $effect(() => {
    glow.value = glowIntensity;
    distortion.value = distortionIntensity;
    if (ready) invalidate?.();
  });

  const vertexShader = `
    varying vec2 vUv;

    void main() {
      vUv = uv;
      gl_Position = vec4(position.xy, 0.0, 1.0);
    }
  `;

  const fragmentShader = `
    uniform vec2 uSize;
    uniform vec2 uPointer;
    uniform vec2 uVelocity;
    uniform float uPresence;
    uniform float uGlowIntensity;
    uniform float uDistortionIntensity;
    varying vec2 vUv;

    void main() {
      vec2 pixel = vec2(vUv.x, 1.0 - vUv.y) * uSize;
      vec2 relative = pixel - uPointer;
      float radius = length(relative);
      float influence = exp(-dot(relative, relative) / 22000.0) * uPresence;
      float glow = influence * uGlowIntensity;
      float speed = length(uVelocity);
      float ripple = sin(radius * 0.045) * speed * 0.24;
      float stretch = 0.22 + min(speed / 180.0, 0.35);
      vec2 radial = relative / max(radius, 18.0);
      vec2 grid = pixel + influence * uDistortionIntensity * (relative * stretch + radial * ripple - uVelocity * 0.42);

      vec2 distanceToLine = abs(fract(grid / 46.0 + 0.5) - 0.5) * 46.0;
      vec2 edge = max(fwidth(grid), vec2(0.35));
      vec2 lines = 1.0 - smoothstep(vec2(0.15), vec2(0.6) + edge, distanceToLine);
      float line = max(lines.x, lines.y);
      gl_FragColor = vec4(1.0, 0.86 + min(glow, 1.0) * 0.14, 0.84 + min(glow, 1.0) * 0.16, line * (0.075 + glow * 0.4));
    }
  `;

  onMount(() => {
    const area = canvas.parentElement;
    let renderer;
    try {
      renderer = new WebGLRenderer({ canvas, alpha: true });
    } catch {
      return;
    }

    const scene = new Scene();
    const camera = new OrthographicCamera();
    const geometry = new PlaneGeometry(2, 2);
    const uniforms = {
      uSize: { value: new Vector2() },
      uPointer: { value: new Vector2() },
      uVelocity: { value: new Vector2() },
      uPresence: { value: 0 },
      uGlowIntensity: glow,
      uDistortionIntensity: distortion
    };
    const material = new ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true });
    const mesh = new Mesh(geometry, material);
    mesh.frustumCulled = false;
    scene.add(mesh);

    const velocity = uniforms.uVelocity.value;
    const pointer = uniforms.uPointer.value;
    const impulse = new Vector2();
    let active = false, frame = 0, lastFrame = 0, lastMove = 0;

    function requestDraw() {
      if (!frame) frame = requestAnimationFrame(draw);
    }

    function draw(now) {
      frame = 0;
      const dt = Math.min((now - lastFrame) / 1000, 0.05);
      lastFrame = now;
      const reduced = prefersReducedMotion.current;
      const target = active && !reduced ? 1 : 0;
      const presence = uniforms.uPresence;
      presence.value += (target - presence.value) * (1 - Math.exp(-16 * dt));
      velocity.lerp(impulse, 1 - Math.exp(-25 * dt));
      impulse.multiplyScalar(Math.exp(-10 * dt));
      const moving = Math.abs(target - presence.value) > 0.002 || velocity.lengthSq() > 0.04 || impulse.lengthSq() > 0.04;

      if (!moving || reduced) {
        presence.value = target;
        velocity.set(0, 0);
        impulse.set(0, 0);
      }
      renderer.render(scene, camera);
      if (moving && !reduced) requestDraw();
    }

    function resize() {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.setSize(area.clientWidth, area.clientHeight, false);
      uniforms.uSize.value.set(area.clientWidth, area.clientHeight);
      requestDraw();
    }

    function move(event) {
      if (event.pointerType === 'touch' || prefersReducedMotion.current) return;
      const bounds = area.getBoundingClientRect();
      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;
      if (active) {
        const elapsed = Math.max(event.timeStamp - lastMove, 8);
        impulse.set(x - pointer.x, y - pointer.y).multiplyScalar(14 / elapsed).clampLength(0, 110);
      }
      pointer.set(x, y);
      active = true;
      lastMove = event.timeStamp;
      requestDraw();
    }

    function leave() {
      active = false;
      requestDraw();
    }

    function contextLost() { ready = false; }
    function contextRestored() { ready = true; resize(); }

    const observer = new ResizeObserver(resize);
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    observer.observe(area);
    area.addEventListener('pointermove', move);
    area.addEventListener('pointerleave', leave);
    motion.addEventListener('change', leave);
    canvas.addEventListener('webglcontextlost', contextLost);
    canvas.addEventListener('webglcontextrestored', contextRestored);
    invalidate = requestDraw;
    ready = true;
    resize();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      area.removeEventListener('pointermove', move);
      area.removeEventListener('pointerleave', leave);
      motion.removeEventListener('change', leave);
      canvas.removeEventListener('webglcontextlost', contextLost);
      canvas.removeEventListener('webglcontextrestored', contextRestored);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  });
</script>

<canvas bind:this={canvas} class:grid-ready={ready} aria-hidden="true"></canvas>

<style>
  canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; visibility: hidden; }
  canvas.grid-ready { visibility: visible; }
</style>
