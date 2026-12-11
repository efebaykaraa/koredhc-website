<script>
  import { Canvas } from '@threlte/core';
  import Scene from './Scene.svelte';

  let { onready } = $props();
</script>

<Canvas><Scene {onready} /></Canvas>
