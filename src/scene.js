import * as THREE from 'three';

export function initHeroScene(canvas) {
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = motionPreference.matches;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      powerPreference: 'low-power'
    });
  } catch (error) {
    console.warn('WebGL is unavailable; using the static hero background.', error);
    canvas.classList.add('scene-unavailable');
    return () => {};
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 40);
  camera.position.z = 12;

  const positions = new Float32Array(96 * 3);
  for (let index = 0; index < positions.length; index += 3) {
    positions[index] = (Math.random() - 0.32) * 18;
    positions[index + 1] = (Math.random() - 0.5) * 9;
    positions[index + 2] = -Math.random() * 12;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({
    color: '#b2d8d0',
    size: 0.035,
    transparent: true,
    opacity: 0.4,
    depthWrite: false,
    sizeAttenuation: true
  });
  const field = new THREE.Points(geometry, material);
  scene.add(field);

  let frame = 0;
  let lastFrame = 0;
  let active = true;

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    renderer.setSize(bounds.width, bounds.height, false);
    camera.aspect = bounds.width / bounds.height;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }

  function render(time) {
    if (!active || document.hidden) return;
    frame = window.requestAnimationFrame(render);
    if (time - lastFrame < 40) return;
    lastFrame = time;
    field.rotation.y += 0.00008;
    renderer.render(scene, camera);
  }

  function updateVisibility() {
    if (document.hidden || reducedMotion) {
      window.cancelAnimationFrame(frame);
      frame = 0;
      return;
    }
    if (!frame) frame = window.requestAnimationFrame(render);
  }

  function updateMotion(event) {
    reducedMotion = event.matches;
    updateVisibility();
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', updateVisibility);
  motionPreference.addEventListener('change', updateMotion);
  updateVisibility();

  return () => {
    active = false;
    window.cancelAnimationFrame(frame);
    window.removeEventListener('resize', resize);
    document.removeEventListener('visibilitychange', updateVisibility);
    motionPreference.removeEventListener('change', updateMotion);
    geometry.dispose();
    material.dispose();
    renderer.dispose();
  };
}
