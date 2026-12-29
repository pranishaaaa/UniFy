import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import landDots from "./land-dots.json";
import { COUNTRY_COORDS, type CountryCount } from "./countries";

const COLOR = {
  ocean: 0x0d5a43,
  land: 0x7fe3b4,
  cap: 0x0a2e25,
  tassel: 0xd8285f,
};
const TILT = 0.2;
const IDLE_SPEED = 0.09;

const rad = THREE.MathUtils.degToRad;

function onSphere(lat: number, lon: number, radius: number) {
  const phi = rad(90 - lat);
  const theta = rad(lon);
  return new THREE.Vector3(
    radius * Math.sin(phi) * Math.sin(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.cos(theta),
  );
}

function buildLand() {
  const count = landDots.length / 2;
  const mesh = new THREE.InstancedMesh(
    new THREE.CircleGeometry(0.0135, 10),
    new THREE.MeshBasicMaterial({ color: COLOR.land }),
    count,
  );
  const dot = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    dot.position.copy(
      onSphere(landDots[i * 2] / 10, landDots[i * 2 + 1] / 10, 1.003),
    );
    dot.lookAt(dot.position.clone().multiplyScalar(2));
    dot.updateMatrix();
    mesh.setMatrixAt(i, dot.matrix);
  }
  return mesh;
}

/** One column per country; height follows the number of universities listed there. */
function buildPins(countries: CountryCount[]) {
  const group = new THREE.Group();
  const max = Math.max(1, ...countries.map((c) => c.count));
  for (const { name, count } of countries) {
    const coords = COUNTRY_COORDS[name];
    if (!coords) continue;
    const height = 0.05 + 0.2 * Math.sqrt(count / max);
    const pin = new THREE.Group();
    const material = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.4,
    });
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.006, 0.006, height, 8),
      material,
    );
    stem.position.y = height / 2;
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.02, 16, 12),
      material,
    );
    head.position.y = height;
    pin.add(stem, head);
    pin.position.copy(onSphere(...coords, 1));
    pin.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      pin.position.clone().normalize(),
    );
    pin.userData = { name, height };
    group.add(pin);
  }
  return group;
}

function buildCap() {
  const cap = new THREE.Group();
  const cloth = new THREE.MeshStandardMaterial({
    color: COLOR.cap,
    roughness: 0.62,
    side: THREE.DoubleSide,
  });
  const thread = new THREE.MeshStandardMaterial({
    color: COLOR.tassel,
    roughness: 0.55,
  });

  const crown = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.45, 0.27, 64, 1, true),
    cloth,
  );
  crown.position.y = 0.135;

  const board = new THREE.Mesh(
    new RoundedBoxGeometry(1.12, 0.045, 1.12, 4, 0.02),
    cloth,
  );
  board.position.y = 0.28;
  board.rotation.y = Math.PI / 4 + 0.16;

  const button = new THREE.Mesh(
    new THREE.SphereGeometry(0.035, 20, 14),
    thread,
  );
  button.scale.y = 0.55;
  button.position.y = 0.31;

  // The cord runs from the button to the corner nearest the viewer's right.
  const angle = 0.5;
  const reach = 0.72;
  const edge = new THREE.Vector3(
    Math.cos(angle) * reach,
    0.31,
    Math.sin(angle) * reach,
  );
  const cord = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.315, 0),
        new THREE.Vector3(edge.x * 0.5, 0.318, edge.z * 0.5),
        edge,
      ]),
      24,
      0.011,
      8,
    ),
    thread,
  );

  const tassel = new THREE.Group();
  tassel.position.copy(edge);
  const drop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.011, 0.011, 0.24, 8),
    thread,
  );
  drop.position.y = -0.12;
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.034, 18, 14), thread);
  knot.position.y = -0.25;
  const fringe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.052, 0.19, 18),
    thread,
  );
  fringe.position.y = -0.36;
  tassel.add(drop, knot, fringe);

  cap.add(crown, board, button, cord, tassel);
  cap.position.y = 0.87;
  return { cap, tassel };
}

export type GlobeHandle = {
  focus: (country: string | null) => void;
  setCountries: (countries: CountryCount[]) => void;
  dispose: () => void;
};

export function createGlobe(
  container: HTMLElement,
  label: HTMLElement,
  { reducedMotion }: { reducedMotion: boolean },
): GlobeHandle {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.domElement.style.cssText = "display:block;touch-action:pan-y";
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.45;

  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 30);
  camera.position.set(0, 0.2, 6.1);
  camera.lookAt(0, 0.2, 0);

  const key = new THREE.DirectionalLight(0xffffff, 2);
  key.position.set(-3, 4, 4);
  scene.add(key);

  const tilt = new THREE.Group();
  tilt.rotation.set(TILT, 0, -0.1);
  scene.add(tilt);

  const world = new THREE.Group();
  world.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(1, 96, 64),
      new THREE.MeshPhysicalMaterial({
        color: COLOR.ocean,
        roughness: 0.6,
        clearcoat: 0.25,
        clearcoatRoughness: 0.6,
      }),
    ),
    buildLand(),
  );
  let pins = new THREE.Group();
  world.add(pins);
  const { cap, tassel } = buildCap();
  tilt.add(world, cap);

  // Start with Europe in view, where the catalog is densest.
  let yaw = -0.35;
  let velocity = 0;
  let targetYaw: number | null = null;
  let focused: string | null = null;
  let swing = 0;
  let swingVelocity = 0;
  let dragX: number | null = null;
  let frame = 0;
  let visible = true;
  let last = performance.now();

  const point = new THREE.Vector3();

  function placeLabel() {
    const pin = pins.children.find((p) => p.userData.name === focused);
    if (!pin) {
      label.style.opacity = "0";
      return;
    }
    point.set(0, pin.userData.height, 0);
    pin.localToWorld(point);
    const facing = point.z > 0.35;
    point.project(camera);
    const x = ((point.x + 1) / 2) * container.clientWidth;
    const y = ((1 - point.y) / 2) * container.clientHeight;
    label.style.opacity = facing ? "1" : "0";
    label.style.transform = `translate(${x}px, ${y}px) translate(-50%, calc(-100% - 10px))`;
  }

  function render() {
    world.rotation.y = yaw;
    tassel.rotation.z = swing;
    scene.updateMatrixWorld();
    placeLabel();
    renderer.render(scene, camera);
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const before = yaw;

    if (dragX === null) {
      if (targetYaw !== null) {
        yaw += (targetYaw - yaw) * (1 - Math.exp(-4 * dt));
      } else {
        velocity += (IDLE_SPEED - velocity) * (1 - Math.exp(-1.5 * dt));
        yaw += velocity * dt;
      }
    }

    // The tassel lags behind the spin like a small damped pendulum.
    const spin = (yaw - before) / Math.max(dt, 0.001);
    const rest = THREE.MathUtils.clamp(-spin * 0.16, -0.4, 0.4);
    swingVelocity += ((rest - swing) * 38 - swingVelocity * 3.2) * dt;
    swing += swingVelocity * dt;

    render();
  }

  function start() {
    cancelAnimationFrame(frame);
    if (reducedMotion) {
      render();
    } else if (visible) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  function resize() {
    const { clientWidth, clientHeight } = container;
    if (!clientWidth || !clientHeight) return;
    renderer.setSize(clientWidth, clientHeight);
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
    render();
  }

  function onDown(event: PointerEvent) {
    dragX = event.clientX;
    targetYaw = null;
    velocity = 0;
    renderer.domElement.setPointerCapture(event.pointerId);
  }
  function onMove(event: PointerEvent) {
    if (dragX === null) return;
    const delta = (event.clientX - dragX) * 0.006;
    dragX = event.clientX;
    yaw += delta;
    velocity = THREE.MathUtils.clamp(delta * 60, -4, 4);
    if (reducedMotion) render();
  }
  function onUp() {
    dragX = null;
  }

  const canvas = renderer.domElement;
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    start();
  });
  visibilityObserver.observe(container);

  function disposeTree(root: THREE.Object3D) {
    root.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.geometry.dispose();
      (object.material as THREE.Material).dispose();
    });
  }

  resize();
  start();

  return {
    focus(country) {
      focused = country;
      const coords = country ? COUNTRY_COORDS[country] : undefined;
      for (const pin of pins.children) {
        const material = (pin.children[0] as THREE.Mesh)
          .material as THREE.MeshStandardMaterial;
        const on = pin.userData.name === country;
        material.color.set(on ? COLOR.tassel : 0xffffff);
      }
      if (coords) {
        const goal = -rad(coords[1]);
        const turn = Math.PI * 2;
        targetYaw = goal + Math.round((yaw - goal) / turn) * turn;
        if (reducedMotion) yaw = targetYaw;
      } else {
        targetYaw = null;
      }
      if (reducedMotion) render();
    },
    setCountries(countries) {
      disposeTree(pins);
      world.remove(pins);
      pins = buildPins(countries);
      world.add(pins);
      render();
    },
    dispose() {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      disposeTree(scene);
      environment.dispose();
      pmrem.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
