<script>
  import * as THREE from 'three';
  import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
  import { T, useTask, useThrelte } from '@threlte/core';
  import { useGltf } from '@threlte/extras';
  import { SecondOrder } from './dynamics.js';

  let { onready } = $props();
  const { renderer, scene } = useThrelte();
  const gltf = useGltf(`${import.meta.env.BASE_URL}model.glb`);

  // GLB içinde materyal yok → kendi kırmızı lake materyalimiz + stüdyo yansıması
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const red = getComputedStyle(document.documentElement).getPropertyValue('--red').trim();
  const mat = new THREE.MeshPhysicalMaterial({ color: red, emissive: red, emissiveIntensity: 0.18,
    metalness: 0.14, roughness: 0.32, specularIntensity: 0.35, clearcoat: 0.28,
    clearcoatRoughness: 0.22, envMapIntensity: 0.65, toneMapped: false });

  let fit = $state({ s: 1, p: [0, 0, 0] });
  let rot = $state([0, 0, 0]);
  let pointer = [0, 0], angle = 0, lastY = typeof window !== 'undefined' ? window.scrollY : 0;
  const tilt = new SecondOrder(1.4, 0.5, 2.0, [0, 0]);   // imleç eğimi
  const boost = new SecondOrder(2.0, 0.9, 0.0, [0]);     // kaydırma hızı → dönüş hızı

  $effect(() => {
    const g = $gltf;
    if (!g) return;
    const box = new THREE.Box3().setFromObject(g.scene);
    const size = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    const s = 2.7 / Math.max(size.x, size.y, size.z);
    fit = { s, p: [-c.x * s, -c.y * s, -c.z * s] };
    g.scene.traverse((o) => { if (o.isMesh) o.material = mat; });
    onready?.();
  });

  useTask((dt) => {
    dt = Math.min(dt, 1 / 30);
    const v = Math.abs(window.scrollY - lastY) / dt; lastY = window.scrollY;     // px/sn
    const b = Math.max(0, boost.update(dt, [Math.min(v, 5000)])[0]);
    angle += dt * (0.7 + b * 0.0016);                                            // sürekli dönüş + kaydırma ivmesi
    const [x, y] = tilt.update(dt, pointer);
    rot = [y * 0.25, angle, x * 0.05];
  });
</script>

<svelte:window onpointermove={(e) => (pointer = [(e.clientX / innerWidth - 0.5) * 2, (e.clientY / innerHeight - 0.5) * 2])} />

<T.PerspectiveCamera makeDefault position={[0, 0, 7]} fov={30} />
<T.AmbientLight intensity={0.35} />
<T.DirectionalLight position={[3, 4, 5]} intensity={1.8} />
<T.DirectionalLight position={[-4, 1, -3]} intensity={0.9} color="#ffd9d9" />
{#if $gltf}
  <T.Group rotation={rot}>
    <T is={$gltf.scene} scale={fit.s} position={fit.p} />
  </T.Group>
{/if}
