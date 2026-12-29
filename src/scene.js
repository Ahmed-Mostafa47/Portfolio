import * as THREE from 'three';

export function initHeroScene(canvas) {
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = motionPreference.matches;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'low-power'
    });
  } catch (error) {
    console.warn('WebGL is unavailable; using the static hero background.', error);
    canvas.classList.add('scene-unavailable');
    return () => {};
  }

  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);
  const disposables = [];
  const track = (resource) => {
    disposables.push(resource);
    return resource;
  };

  const starCount = 180;
  const positions = new Float32Array(starCount * 3);
  for (let index = 0; index < starCount; index += 1) {
    const offset = index * 3;
    positions[offset] = (Math.random() - 0.28) * 22;
    positions[offset + 1] = (Math.random() - 0.5) * 12;
    positions[offset + 2] = (Math.random() - 0.5) * 18 - 2;
  }
  const starGeometry = track(new THREE.BufferGeometry());
  starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const starMaterial = track(new THREE.PointsMaterial({
    color: '#b7ded5',
    size: 0.042,
    transparent: true,
    opacity: 0.56,
    depthWrite: false,
    sizeAttenuation: true
  }));
  const stars = new THREE.Points(starGeometry, starMaterial);
  scene.add(stars);

  const sculpture = new THREE.Group();
  const cube = new THREE.Group();
  const shellGeometry = track(new THREE.BoxGeometry(2.35, 2.35, 2.35));
  const shell = new THREE.LineSegments(
    track(new THREE.EdgesGeometry(shellGeometry)),
    track(new THREE.LineBasicMaterial({ color: '#8bd9c7', transparent: true, opacity: 0.62 }))
  );
  cube.add(shell);

  const innerGeometry = track(new THREE.BoxGeometry(1.48, 1.48, 1.48));
  const innerCube = new THREE.LineSegments(
    track(new THREE.EdgesGeometry(innerGeometry)),
    track(new THREE.LineBasicMaterial({ color: '#9aaeff', transparent: true, opacity: 0.4 }))
  );
  innerCube.rotation.set(0.35, 0.25, 0.18);
  cube.add(innerCube);

  const core = new THREE.Mesh(
    track(new THREE.IcosahedronGeometry(0.46, 1)),
    track(new THREE.MeshBasicMaterial({ color: '#8bd9c7', wireframe: true, transparent: true, opacity: 0.38 }))
  );
  cube.add(core);
  sculpture.add(cube);

  const halo = new THREE.Mesh(
    track(new THREE.TorusGeometry(1.85, 0.008, 6, 96)),
    track(new THREE.MeshBasicMaterial({ color: '#9aaeff', transparent: true, opacity: 0.4 }))
  );
  halo.rotation.set(1.15, 0.28, -0.3);
  sculpture.add(halo);

  const satelliteGeometry = track(new THREE.OctahedronGeometry(0.14, 0));
  const satellite = new THREE.Mesh(
    satelliteGeometry,
    track(new THREE.MeshBasicMaterial({ color: '#b7ded5', wireframe: true, transparent: true, opacity: 0.8 }))
  );
  const satelliteOrbit = new THREE.Group();
  satellite.position.x = 2.45;
  satelliteOrbit.add(satellite);
  sculpture.add(satelliteOrbit);
  scene.add(sculpture);

  const pointer = new THREE.Vector2();
  const currentPointer = new THREE.Vector2();
  const clock = new THREE.Clock();
  let frame = 0;
  let active = true;
  let inView = true;

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const mobile = bounds.width < 760;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1 : 1.35));
    renderer.setSize(bounds.width, bounds.height, false);
    camera.aspect = bounds.width / bounds.height;
    camera.position.z = mobile ? 12.5 : 10.5;
    sculpture.position.set(mobile ? 2.25 : 4, mobile ? 0.25 : 0.1, -0.8);
    sculpture.scale.setScalar(mobile ? 0.76 : 1);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }

  function animate() {
    if (!active || reducedMotion || document.hidden || !inView) {
      frame = 0;
      return;
    }

    frame = window.requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();
    currentPointer.lerp(pointer, 0.045);
    sculpture.rotation.y = Math.sin(elapsed * 0.18) * 0.1 + currentPointer.x * 0.14;
    sculpture.rotation.x = Math.sin(elapsed * 0.16) * 0.045 - currentPointer.y * 0.1;
    cube.rotation.y = elapsed * 0.12;
    cube.rotation.x = Math.sin(elapsed * 0.2) * 0.055;
    innerCube.rotation.y = 0.25 + elapsed * 0.08;
    satelliteOrbit.rotation.y = elapsed * 0.34;
    satelliteOrbit.rotation.x = Math.sin(elapsed * 0.22) * 0.2;
    halo.rotation.z = -0.3 + Math.sin(elapsed * 0.12) * 0.08;
    stars.rotation.y = currentPointer.x * 0.012 + elapsed * 0.002;
    stars.position.y = -currentPointer.y * 0.08;
    renderer.render(scene, camera);
  }

  function updateAnimation() {
    if (!active || reducedMotion || document.hidden || !inView) {
      window.cancelAnimationFrame(frame);
      frame = 0;
      return;
    }
    if (!frame) frame = window.requestAnimationFrame(animate);
  }

  function onPointerMove(event) {
    pointer.set((event.clientX / window.innerWidth - 0.5) * 2, (event.clientY / window.innerHeight - 0.5) * 2);
  }

  function onMotionPreferenceChange(event) {
    reducedMotion = event.matches;
    if (reducedMotion) {
      sculpture.rotation.set(0, 0, 0);
      cube.rotation.set(0, 0, 0);
      stars.rotation.set(0, 0, 0);
      renderer.render(scene, camera);
    }
    updateAnimation();
  }

  const sceneObserver = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    updateAnimation();
  });
  sceneObserver.observe(canvas);
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  document.addEventListener('visibilitychange', updateAnimation);
  motionPreference.addEventListener('change', onMotionPreferenceChange);
  resize();
  updateAnimation();

  return () => {
    active = false;
    window.cancelAnimationFrame(frame);
    sceneObserver.disconnect();
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', onPointerMove);
    document.removeEventListener('visibilitychange', updateAnimation);
    motionPreference.removeEventListener('change', onMotionPreferenceChange);
    disposables.forEach((resource) => resource.dispose());
    renderer.dispose();
  };
}
