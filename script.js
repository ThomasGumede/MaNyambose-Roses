import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const ROSE_MODEL_URL = "https://tevy.dev/models/red-rose-bush/v1/lod0.glb";
const BASIS_TRANSCODER = "https://cdn.jsdelivr.net/npm/three@0.186.1/examples/jsm/libs/basis/";

const intro = document.getElementById("intro");
const envelope = document.getElementById("envelope");
const openLetterButton = document.getElementById("openLetter");
const replayButton = document.getElementById("replayButton");
const experience = document.getElementById("experience");
const gardenStage = document.getElementById("gardenStage");
const canvas = document.getElementById("gardenCanvas");
const loadingLabel = document.getElementById("loadingLabel");
const petalLayer = document.getElementById("petalLayer");
const petalButton = document.getElementById("petalButton");
const loveToast = document.getElementById("loveToast");

let introTimer;
let leaveTimer;
let introOpened = false;
let toastTimer;

function openTheLetter() {
  if (introOpened) return;
  introOpened = true;
  window.clearTimeout(introTimer);
  envelope.classList.add("is-open");
  intro.classList.add("is-opening");
  document.body.classList.add("letter-opening");
  leaveTimer = window.setTimeout(() => {
    intro.classList.add("is-leaving");
    document.body.classList.add("letter-opened");
  }, 2050);
  window.setTimeout(() => {
    intro.hidden = true;
  }, 3300);
}

openLetterButton.addEventListener("click", openTheLetter);
envelope.addEventListener("click", openTheLetter);
introTimer = window.setTimeout(openTheLetter, 1050);

function replayLetter() {
  window.clearTimeout(introTimer);
  window.clearTimeout(leaveTimer);
  introOpened = false;
  intro.hidden = false;
  intro.classList.remove("is-leaving", "is-opening");
  envelope.classList.remove("is-open");
  document.body.classList.remove("letter-opening", "letter-opened");
  window.scrollTo({ top: 0, behavior: "smooth" });
  window.setTimeout(() => { introTimer = window.setTimeout(openTheLetter, 950); }, 80);
}
replayButton.addEventListener("click", replayLetter);

function makePetals(count = 22) {
  for (let i = 0; i < count; i += 1) {
    const petal = document.createElement("span");
    petal.className = "petal";
    petal.style.left = `${Math.random() * 100}%`;
    petal.style.setProperty("--size", `${7 + Math.random() * 9}px`);
    petal.style.setProperty("--duration", `${10 + Math.random() * 12}s`);
    petal.style.setProperty("--delay", `${-Math.random() * 20}s`);
    petal.style.setProperty("--drift", `${-85 + Math.random() * 170}px`);
    petal.style.setProperty("--rotation", `${Math.random() * 220}deg`);
    petal.style.setProperty("--opacity", `${0.20 + Math.random() * 0.45}`);
    petalLayer.appendChild(petal);
  }
}
makePetals();

function showLoveToast(message) {
  loveToast.textContent = message;
  loveToast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => loveToast.classList.remove("show"), 2600);
}

function releasePetalBurst() {
  for (let i = 0; i < 20; i += 1) {
    const petal = document.createElement("span");
    petal.className = "petal burst-petal";
    petal.style.left = `${35 + Math.random() * 30}%`;
    petal.style.setProperty("--size", `${8 + Math.random() * 10}px`);
    petal.style.setProperty("--duration", `${4 + Math.random() * 3}s`);
    petal.style.setProperty("--delay", `${Math.random() * .55}s`);
    petal.style.setProperty("--drift", `${-180 + Math.random() * 360}px`);
    petal.style.setProperty("--rotation", `${Math.random() * 220}deg`);
    petal.style.setProperty("--opacity", `${0.45 + Math.random() * 0.45}`);
    petalLayer.appendChild(petal);
    window.setTimeout(() => petal.remove(), 8000);
  }
  showLoveToast("A thousand kisses, just for you. 💋");
}
petalButton.addEventListener("click", releasePetalBurst);

async function createRoseGarden() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  } catch (error) {
    showFallback("This browser could not start the 3D garden, so here is the rose preview.");
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x14070d);
  scene.fog = new THREE.FogExp2(0x14070d, 0.045);

  const camera = new THREE.PerspectiveCamera(39, 1, 0.1, 70);
  camera.position.set(0, 1.65, 8.3);
  camera.lookAt(0, 0.82, 0);

  scene.add(new THREE.HemisphereLight(0xffdce1, 0x21101a, 2.25));
  const keyLight = new THREE.DirectionalLight(0xffe6e5, 3.0);
  keyLight.position.set(-3.5, 6, 5);
  scene.add(keyLight);
  const warmRim = new THREE.PointLight(0xff315c, 85, 14, 2);
  warmRim.position.set(3.2, 2.7, -1.2);
  scene.add(warmRim);
  const softFill = new THREE.PointLight(0xc64a6b, 38, 12, 2);
  softFill.position.set(-4, 1.3, 2);
  scene.add(softFill);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 80),
    new THREE.MeshStandardMaterial({ color: 0x160a10, roughness: 0.96, metalness: 0.02 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.025;
  scene.add(floor);

  // A few soft, distant lights keep the background from feeling flat.
  const glowGeometry = new THREE.BufferGeometry();
  const glowPositions = [];
  const glowColors = [];
  for (let i = 0; i < 150; i += 1) {
    glowPositions.push((Math.random() - 0.5) * 17, Math.random() * 5.8 - 0.5, -2 - Math.random() * 6);
    const c = new THREE.Color().setHSL(0.95 + Math.random() * 0.05, 0.55, 0.45 + Math.random() * 0.3);
    glowColors.push(c.r, c.g, c.b);
  }
  glowGeometry.setAttribute("position", new THREE.Float32BufferAttribute(glowPositions, 3));
  glowGeometry.setAttribute("color", new THREE.Float32BufferAttribute(glowColors, 3));
  const glowPoints = new THREE.Points(glowGeometry, new THREE.PointsMaterial({ size: 0.035, vertexColors: true, transparent: true, opacity: 0.7, depthWrite: false }));
  scene.add(glowPoints);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0.87, 0);
  controls.enableDamping = true;
  controls.dampingFactor = 0.055;
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.32;
  controls.minPolarAngle = Math.PI * 0.34;
  controls.maxPolarAngle = Math.PI * 0.57;

  const ktx2 = new KTX2Loader().setTranscoderPath(BASIS_TRANSCODER).detectSupport(renderer);
  const loader = new GLTFLoader().setKTX2Loader(ktx2).setMeshoptDecoder(MeshoptDecoder);
  const windClock = { value: 0 };
  const windMaterials = new Set();

  try {
    const gltf = await loader.loadAsync(ROSE_MODEL_URL);
    const prototype = gltf.scene;
    prototype.updateMatrixWorld(true);

    // Animate the model's real per-vertex WIND attribute: stems sway and leaves flutter.
    prototype.traverse((object) => {
      if (!object.isMesh || !object.geometry.attributes._wind) return;
      const applyWind = (material) => {
        const animated = material.clone();
        animated.onBeforeCompile = (shader) => {
          shader.uniforms.windTime = windClock;
          shader.vertexShader = shader.vertexShader
            .replace("#include <common>", `#include <common>\nattribute vec4 _wind;\nuniform float windTime;`)
            .replace("#include <begin_vertex>", `#include <begin_vertex>\nfloat phase = _wind.g * 6.2832;\nfloat sway = _wind.r * 0.12 * sin(windTime * 1.4 + phase);\nfloat flutter = _wind.b * 0.02 * sin(windTime * 9.0 + phase * 7.0);\ntransformed.x += sway + flutter;\ntransformed.z += 0.6 * sway - flutter;`);
        };
        animated.customProgramCacheKey = () => "rose-wind-shader-v1";
        animated.needsUpdate = true;
        windMaterials.add(animated);
        return animated;
      };
      object.material = Array.isArray(object.material)
        ? object.material.map(applyWind)
        : applyWind(object.material);
    });

    const bounds = new THREE.Box3().setFromObject(prototype);
    const dimensions = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    const fitScale = 1.75 / Math.max(dimensions.y, 0.001);
    const bushes = [];

    const addBush = (x, z, scale, rotation) => {
      const group = new THREE.Group();
      const model = prototype.clone(true);
      model.scale.setScalar(fitScale);
      model.position.set(-center.x * fitScale, -bounds.min.y * fitScale, -center.z * fitScale);
      group.add(model);
      group.position.set(x, 0, z);
      group.scale.setScalar(scale);
      group.rotation.y = rotation;
      group.userData.baseY = 0;
      group.userData.phase = Math.random() * Math.PI * 2;
      scene.add(group);
      bushes.push(group);
    };

    addBush(0, 0.1, 1.36, 0.02);
    addBush(-1.65, -0.65, 1.02, 0.52);
    addBush(1.65, -0.8, 1.00, -0.48);

    gardenStage.classList.add("scene-ready");
    loadingLabel.textContent = "Your garden is in bloom";

    const clock = new THREE.Clock();
    const resize = () => {
      const width = gardenStage.clientWidth;
      const height = gardenStage.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      const mobile = width < 700;
      camera.position.z = mobile ? 8.9 : 8.3;
      camera.fov = mobile ? 43 : 39;
      camera.updateProjectionMatrix();
      bushes[0].scale.setScalar(mobile ? 1.15 : 1.36);
      bushes[1].position.x = mobile ? -1.12 : -1.65;
      bushes[2].position.x = mobile ? 1.12 : 1.65;
      bushes[1].scale.setScalar(mobile ? 0.78 : 1.02);
      bushes[2].scale.setScalar(mobile ? 0.78 : 1.0);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(gardenStage);
    resize();

    const render = () => {
      requestAnimationFrame(render);
      const elapsed = clock.getElapsedTime();
      windClock.value = elapsed;
      bushes.forEach((bush) => {
        const phase = bush.userData.phase;
        bush.rotation.z = Math.sin(elapsed * 0.62 + phase) * 0.018;
        bush.rotation.x = Math.cos(elapsed * 0.48 + phase) * 0.009;
        bush.position.y = Math.sin(elapsed * 0.72 + phase) * 0.012;
      });
      glowPoints.rotation.y = Math.sin(elapsed * 0.035) * 0.025;
      controls.update();
      renderer.render(scene, camera);
    };
    render();
  } catch (error) {
    console.error("Rose garden could not load:", error);
    showFallback("The 3D model could not load. Showing the rose image instead.");
    controls.dispose();
    renderer.dispose();
  }
}

function showFallback(message) {
  gardenStage.classList.add("scene-fallback");
  loadingLabel.textContent = message;
  loadingLabel.classList.add("fallback-message");
  const preview = document.getElementById("rosePreview");
  preview.alt = "Red rose bush — static preview while the 3D model is unavailable";
}

createRoseGarden();
