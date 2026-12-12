<script>
  import * as THREE from 'three';
  import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
  import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
  import { T, useLoader, useTask, useThrelte } from '@threlte/core';
  import { useGltf } from '@threlte/extras';
  import colorMap from '../assets/hero/color.png?hero-texture';
  import aoMap from '../assets/hero/ao.png?hero-texture';
  import normalMap from '../assets/hero/normal.png?hero-texture';
  import roughnessMap from '../assets/hero/roughness.png?hero-texture';
  import { SecondOrder } from './dynamics.js';

  let { onready } = $props();
  const { renderer, scene } = useThrelte();
  const gltf = useGltf('./model.glb');
  const surfaceMaps = useLoader(THREE.TextureLoader).load({
    map: colorMap,
    aoMap,
    normalMap,
    roughnessMap
  }, {
    transform(texture) {
      // GLB UV'leri doku koordinatlarının üst köşeden başlamasını bekler.
      texture.flipY = false;
      return texture;
    }
  });

  // GLB materyalleri için nötr stüdyo yansıması.
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 2;

  RectAreaLightUniformsLib.init();
  const keyLight = new THREE.RectAreaLight('#fff6ef', 12, 3.5, 4.5);
  keyLight.position.set(3.4, 2.3, 4.5);
  keyLight.lookAt(0, 0, 0);

  let fit = $state({ s: 1, p: [0, 0, 0] });
  let ready = $state(false);
  let rot = $state([0, 0, 0]);
  let pointer = [0, 0], angle = 0, lastY = typeof window !== 'undefined' ? window.scrollY : 0;
  const tilt = new SecondOrder(1.4, 0.5, 2.0, [0, 0]);   // imleç eğimi
  const boost = new SecondOrder(2.0, 0.9, 0.0, [0]);     // kaydırma hızı → dönüş hızı

  $effect(() => {
    const g = $gltf;
    const maps = $surfaceMaps;
    if (!g || !maps) return;

    maps.map.colorSpace = THREE.SRGBColorSpace;
    const materials = new Set();
    g.scene.traverse((object) => {
      if (!object.isMesh || !object.geometry.hasAttribute('uv')) return;
      for (const material of [object.material].flat()) {
        if (material.isMeshStandardMaterial) materials.add(material);
      }
    });
    for (const material of materials) {
      Object.assign(material, maps);
      material.needsUpdate = true;
    }

    const box = new THREE.Box3().setFromObject(g.scene);
    const size = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    const s = 2.7 / Math.max(size.x, size.y, size.z);
    fit = { s, p: [-c.x * s, -c.y * s, -c.z * s] };
    ready = true;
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
<T is={keyLight} />
<T.DirectionalLight position={[-4, 1, -3]} intensity={0.9} />
{#if ready && $gltf}
  <T.Group rotation={rot}>
    <T is={$gltf.scene} scale={fit.s} position={fit.p} />
  </T.Group>
{/if}
