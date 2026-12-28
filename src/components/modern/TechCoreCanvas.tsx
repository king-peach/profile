import type React from "react";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

interface TechCoreCanvasProps {
  isDark: boolean;
  className?: string;
}

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) return true;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || "");
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createSoftShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.05,
      size / 2,
      size / 2,
      size * 0.48
    );
    grad.addColorStop(0, "rgba(17, 17, 20, 0.34)");
    grad.addColorStop(0.45, "rgba(17, 17, 20, 0.13)");
    grad.addColorStop(0.78, "rgba(17, 17, 20, 0.03)");
    grad.addColorStop(1, "rgba(17, 17, 20, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates evenly spaced points on a sphere (Fibonacci lattice) to represent
 * a distributed AI neural topology & global engineering network.
 */
function buildFibonacciSphere(count: number, radius: number): THREE.Vector3[] {
  const pts: THREE.Vector3[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    pts.push(new THREE.Vector3(Math.cos(theta) * r * radius, y * radius, Math.sin(theta) * r * radius));
  }
  return pts;
}

/**
 * Builds a precision beveled rounded-square silicon die geometry (ExtrudeGeometry)
 * representing an AI compute / tensor processor core.
 */
function createBeveledSiliconCore(): THREE.ExtrudeGeometry {
  const s = 0.44;
  const r = 0.1;
  const shape = new THREE.Shape();
  shape.moveTo(-s + r, -s);
  shape.lineTo(s - r, -s);
  shape.quadraticCurveTo(s, -s, s, -s + r);
  shape.lineTo(s, s - r);
  shape.quadraticCurveTo(s, s, s - r, s);
  shape.lineTo(-s + r, s);
  shape.quadraticCurveTo(-s, s, -s, s - r);
  shape.lineTo(-s, -s + r);
  shape.quadraticCurveTo(-s, -s, -s + r, -s);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.72,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.075,
    bevelThickness: 0.075,
  });
  geo.center();
  return geo;
}

// Module-scope reusable scratch objects (zero per-frame GC)
const _dummyObj = new THREE.Object3D();
const _tmpColor = new THREE.Color();

/**
 * TechCoreCanvas — Precision AI Neural Astrolabe & Silicon Tensor Core.
 *
 * A composite 8-part procedural Three.js engineering instrument symbolizing
 * AI computation, distributed neural topology, and architectural precision:
 *   1. Beveled anodized obsidian silicon tensor die core
 *   2. Vermilion precision energy seam & inner optical prism frame
 *   3. Faceted frosted optical crystal containment icosahedron
 *   4. Geodesic neural constellation (42 instanced titanium/vermilion nodes)
 *   5. Crisp synaptic network connections (LineSegments)
 *   6. Dual counter-rotating precision astrolabe gimbal rings
 *   7. 36 instanced degree-calibration Vernier ticks around the equatorial ring
 *   8. 12 orbiting inference signal probes + grounded radial contact shadow
 */
export const TechCoreCanvas: React.FC<TechCoreCanvasProps> = ({ isDark, className = "" }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const isDarkRef = useRef(isDark);
  const [fallback, setFallback] = useState(false);

  const themeRefs = useRef<{
    crystalMat?: THREE.MeshPhysicalMaterial;
    coreMat?: THREE.MeshPhysicalMaterial;
    gimbalPrimaryMat?: THREE.MeshPhysicalMaterial;
    gimbalSecondaryMat?: THREE.MeshStandardMaterial;
    synapseMat?: THREE.LineBasicMaterial;
    edgeMat?: THREE.LineBasicMaterial;
    shadowMat?: THREE.MeshBasicMaterial;
    keyLight?: THREE.DirectionalLight;
    hemiLight?: THREE.HemisphereLight;
  }>({});

  // Live theme adaptation without recreating the WebGL context
  useEffect(() => {
    isDarkRef.current = isDark;
    const t = themeRefs.current;
    if (t.crystalMat) {
      t.crystalMat.color.set(isDark ? "#DAE4F4" : "#EEF2F9");
      t.crystalMat.attenuationColor.set(isDark ? "#96B5E8" : "#CAD8EE");
      t.crystalMat.envMapIntensity = isDark ? 1.55 : 1.35;
    }
    if (t.coreMat) {
      t.coreMat.color.set(isDark ? "#1B1D24" : "#18191E");
      t.coreMat.envMapIntensity = isDark ? 1.6 : 1.3;
    }
    if (t.gimbalPrimaryMat) {
      t.gimbalPrimaryMat.color.set(isDark ? "#D7DEE9" : "#2B2D34");
    }
    if (t.gimbalSecondaryMat) {
      t.gimbalSecondaryMat.color.set(isDark ? "#9EA6B4" : "#7A7D86");
    }
    if (t.synapseMat) {
      t.synapseMat.color.set(isDark ? "#D4DCE8" : "#22242A");
      t.synapseMat.opacity = isDark ? 0.28 : 0.22;
    }
    if (t.edgeMat) {
      t.edgeMat.color.set(isDark ? "#E6EDF8" : "#2A2C33");
      t.edgeMat.opacity = isDark ? 0.34 : 0.26;
    }
    if (t.shadowMat) {
      t.shadowMat.opacity = isDark ? 0.52 : 0.34;
    }
    if (t.keyLight) {
      t.keyLight.intensity = isDark ? 2.45 : 2.15;
    }
    if (t.hemiLight) {
      t.hemiLight.intensity = isDark ? 0.9 : 1.18;
    }
  }, [isDark]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setFallback(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);

    const rect = container.getBoundingClientRect();
    const initW = Math.max(240, rect.width || 460);
    const initH = Math.max(240, rect.height || 460);
    renderer.setSize(initW, initH);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Procedural studio reflection environment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(34, initW / initH, 0.1, 45);
    camera.position.set(0, 0.14, 8.2);
    camera.lookAt(0, 0, 0);

    // 3-point warm/cool studio rig + focused vermilion grazing accent
    const hemiLight = new THREE.HemisphereLight(
      0xeef4ff,
      0xd8d2c7,
      isDarkRef.current ? 0.9 : 1.18
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff6ec, isDarkRef.current ? 2.45 : 2.15);
    keyLight.position.set(4.8, 5.6, 5.4);
    scene.add(keyLight);

    const coolRimLight = new THREE.DirectionalLight(0xbed5ff, 1.35);
    coolRimLight.position.set(-5.4, 2.4, -3.6);
    scene.add(coolRimLight);

    const vermilionAccentLight = new THREE.PointLight(0xff4d1c, 1.45, 10);
    vermilionAccentLight.position.set(0, 0, 0.2);
    scene.add(vermilionAccentLight);

    const disposables: Array<{ dispose: () => void }> = [];

    // Root interactive assembly
    const rootGroup = new THREE.Group();
    rootGroup.rotation.set(0.24, -0.42, 0.08);
    scene.add(rootGroup);

    // --------------------------------------------------------
    // PART 1: Precision Beveled Anodized Obsidian Silicon Die
    // --------------------------------------------------------
    const coreGroup = new THREE.Group();
    rootGroup.add(coreGroup);

    const siliconGeo = createBeveledSiliconCore();
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: isDarkRef.current ? "#1B1D24" : "#18191E",
      metalness: 0.88,
      roughness: 0.24,
      clearcoat: 0.9,
      clearcoatRoughness: 0.14,
      envMapIntensity: isDarkRef.current ? 1.6 : 1.3,
    });
    const siliconMesh = new THREE.Mesh(siliconGeo, coreMat);
    coreGroup.add(siliconMesh);
    disposables.push(siliconGeo, coreMat);

    // PART 2: Vermilion Precision Tensor Seam Rings intersecting the silicon core
    const seamGeo = new THREE.TorusGeometry(0.56, 0.022, 16, 64);
    const seamMat = new THREE.MeshStandardMaterial({
      color: "#FF4D1C",
      emissive: new THREE.Color("#FF4D1C"),
      emissiveIntensity: 0.65,
      metalness: 0.35,
      roughness: 0.28,
    });
    const seamA = new THREE.Mesh(seamGeo, seamMat);
    const seamB = new THREE.Mesh(seamGeo, seamMat);
    seamB.rotation.y = Math.PI / 2;
    coreGroup.add(seamA, seamB);
    disposables.push(seamGeo, seamMat);

    // --------------------------------------------------------
    // PART 3: Faceted Frosted Optical Crystal Containment Shell
    // --------------------------------------------------------
    const crystalGeo = new THREE.IcosahedronGeometry(1.06, 0);
    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: isDarkRef.current ? "#DAE4F4" : "#EEF2F9",
      metalness: 0.06,
      roughness: 0.12,
      transmission: isSoftwareGl ? 0 : 0.84,
      transparent: true,
      opacity: isSoftwareGl ? 0.38 : 1,
      ior: 1.52,
      thickness: 1.35,
      attenuationColor: new THREE.Color(isDarkRef.current ? "#96B5E8" : "#CAD8EE"),
      attenuationDistance: 2.2,
      iridescence: 0.92,
      iridescenceIOR: 1.36,
      iridescenceThicknessRange: [160, 440],
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      depthWrite: false,
      envMapIntensity: isDarkRef.current ? 1.55 : 1.35,
    });
    const crystalMesh = new THREE.Mesh(crystalGeo, crystalMat);
    crystalMesh.renderOrder = 2;
    coreGroup.add(crystalMesh);
    disposables.push(crystalGeo, crystalMat);

    const crystalEdgesGeo = new THREE.EdgesGeometry(crystalGeo);
    const edgeMat = new THREE.LineBasicMaterial({
      color: isDarkRef.current ? "#E6EDF8" : "#2A2C33",
      transparent: true,
      opacity: isDarkRef.current ? 0.34 : 0.26,
    });
    const crystalEdges = new THREE.LineSegments(crystalEdgesGeo, edgeMat);
    coreGroup.add(crystalEdges);
    disposables.push(crystalEdgesGeo, edgeMat);

    // --------------------------------------------------------
    // PART 4 & 5: Geodesic Neural Constellation (42 Nodes + Synapses)
    // --------------------------------------------------------
    const neuralGroup = new THREE.Group();
    rootGroup.add(neuralGroup);

    const nodeCount = 42;
    const nodePositions = buildFibonacciSphere(nodeCount, 1.58);
    const nodeGeo = new THREE.SphereGeometry(0.044, 12, 12);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: "#FFFFFF",
      metalness: 0.72,
      roughness: 0.22,
      envMapIntensity: 1.3,
    });
    const nodeInstanced = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);

    for (let i = 0; i < nodeCount; i++) {
      const p = nodePositions[i];
      const isAccentNode = i % 7 === 0;
      _dummyObj.position.copy(p);
      _dummyObj.rotation.set(0, 0, 0);
      _dummyObj.scale.setScalar(isAccentNode ? 1.35 : 0.85 + (i % 3) * 0.12);
      _dummyObj.updateMatrix();
      nodeInstanced.setMatrixAt(i, _dummyObj.matrix);

      if (isAccentNode) {
        _tmpColor.set("#FF4D1C");
      } else {
        _tmpColor.set(i % 2 === 0 ? "#D5DCE6" : "#8E96A4");
      }
      nodeInstanced.setColorAt(i, _tmpColor);
    }
    nodeInstanced.instanceMatrix.needsUpdate = true;
    if (nodeInstanced.instanceColor) nodeInstanced.instanceColor.needsUpdate = true;
    nodeInstanced.computeBoundingSphere();
    neuralGroup.add(nodeInstanced);
    disposables.push(nodeGeo, nodeMat);

    // Connect nearby Fibonacci nodes to form an architectural neural mesh
    const lineCoords: number[] = [];
    const maxLinkDistSq = 0.98 * 0.98;
    for (let i = 0; i < nodeCount; i++) {
      for (let j = i + 1; j < nodeCount; j++) {
        if (nodePositions[i].distanceToSquared(nodePositions[j]) <= maxLinkDistSq) {
          lineCoords.push(
            nodePositions[i].x,
            nodePositions[i].y,
            nodePositions[i].z,
            nodePositions[j].x,
            nodePositions[j].y,
            nodePositions[j].z
          );
        }
      }
    }
    const synapseGeo = new THREE.BufferGeometry();
    synapseGeo.setAttribute("position", new THREE.Float32BufferAttribute(lineCoords, 3));
    const synapseMat = new THREE.LineBasicMaterial({
      color: isDarkRef.current ? "#D4DCE8" : "#22242A",
      transparent: true,
      opacity: isDarkRef.current ? 0.28 : 0.22,
    });
    const synapseLines = new THREE.LineSegments(synapseGeo, synapseMat);
    neuralGroup.add(synapseLines);
    disposables.push(synapseGeo, synapseMat);

    // --------------------------------------------------------
    // PART 6 & 7: Dual Counter-Rotating Astrolabe Gimbal Rings + Vernier Ticks
    // --------------------------------------------------------
    const gimbalOuterGroup = new THREE.Group();
    gimbalOuterGroup.rotation.set(Math.PI * 0.34, 0.22, -0.18);
    rootGroup.add(gimbalOuterGroup);

    const gimbalPrimaryGeo = new THREE.TorusGeometry(2.02, 0.022, 18, 128);
    const gimbalPrimaryMat = new THREE.MeshPhysicalMaterial({
      color: isDarkRef.current ? "#D7DEE9" : "#2B2D34",
      metalness: 0.9,
      roughness: 0.16,
      clearcoat: 0.85,
      envMapIntensity: 1.4,
    });
    const gimbalPrimary = new THREE.Mesh(gimbalPrimaryGeo, gimbalPrimaryMat);
    gimbalOuterGroup.add(gimbalPrimary);
    disposables.push(gimbalPrimaryGeo, gimbalPrimaryMat);

    // 36 instanced Swiss instrument Vernier calibration ticks around the primary gimbal
    const tickCount = 36;
    const tickGeo = new THREE.BoxGeometry(0.016, 0.085, 0.018);
    const tickMat = new THREE.MeshStandardMaterial({
      color: "#9AA2B0",
      metalness: 0.82,
      roughness: 0.34,
    });
    const tickInstanced = new THREE.InstancedMesh(tickGeo, tickMat, tickCount);
    for (let i = 0; i < tickCount; i++) {
      const angle = (i / tickCount) * Math.PI * 2;
      const isMajor = i % 9 === 0;
      const rTick = 2.02 + (isMajor ? 0.075 : 0.055);
      _dummyObj.position.set(Math.cos(angle) * rTick, Math.sin(angle) * rTick, 0);
      _dummyObj.rotation.set(0, 0, angle - Math.PI / 2);
      _dummyObj.scale.set(isMajor ? 1.5 : 1, isMajor ? 1.55 : 0.85, 1);
      _dummyObj.updateMatrix();
      tickInstanced.setMatrixAt(i, _dummyObj.matrix);
      _tmpColor.set(isMajor ? "#FF4D1C" : "#9AA2B0");
      tickInstanced.setColorAt(i, _tmpColor);
    }
    tickInstanced.instanceMatrix.needsUpdate = true;
    if (tickInstanced.instanceColor) tickInstanced.instanceColor.needsUpdate = true;
    tickInstanced.computeBoundingSphere();
    gimbalOuterGroup.add(tickInstanced);
    disposables.push(tickGeo, tickMat);

    // Secondary inclined satin-titanium meridian ring
    const gimbalInnerGroup = new THREE.Group();
    gimbalInnerGroup.rotation.set(-Math.PI * 0.28, -0.45, 0.42);
    rootGroup.add(gimbalInnerGroup);

    const gimbalSecondaryGeo = new THREE.TorusGeometry(2.26, 0.014, 14, 128, Math.PI * 1.48);
    const gimbalSecondaryMat = new THREE.MeshStandardMaterial({
      color: isDarkRef.current ? "#9EA6B4" : "#7A7D86",
      metalness: 0.78,
      roughness: 0.44, // Contrasting satin finish (>= 0.25 roughness delta vs primary)
      envMapIntensity: 1.15,
    });
    const gimbalSecondary = new THREE.Mesh(gimbalSecondaryGeo, gimbalSecondaryMat);
    gimbalInnerGroup.add(gimbalSecondary);
    disposables.push(gimbalSecondaryGeo, gimbalSecondaryMat);

    // --------------------------------------------------------
    // PART 8: 12 Orbiting Inference Signal Probes (InstancedMesh)
    // --------------------------------------------------------
    const probeCount = 12;
    const probeGeo = new THREE.OctahedronGeometry(0.042, 0);
    const probeMat = new THREE.MeshStandardMaterial({
      color: "#FF4D1C",
      emissive: new THREE.Color("#FF4D1C"),
      emissiveIntensity: 0.45,
      metalness: 0.45,
      roughness: 0.24,
    });
    const probeInstanced = new THREE.InstancedMesh(probeGeo, probeMat, probeCount);
    probeInstanced.frustumCulled = false;
    rootGroup.add(probeInstanced);
    disposables.push(probeGeo, probeMat);

    // Grounded soft museum contact shadow plane beneath the instrument
    const shadowTex = createSoftShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(5.2, 2.2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: isDarkRef.current ? 0.52 : 0.34,
      depthWrite: false,
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.position.set(0, -2.35, -0.2);
    shadowMesh.rotation.x = -Math.PI * 0.44;
    scene.add(shadowMesh);
    disposables.push(shadowTex, shadowGeo, shadowMat);

    themeRefs.current = {
      crystalMat,
      coreMat,
      gimbalPrimaryMat,
      gimbalSecondaryMat,
      synapseMat,
      edgeMat,
      shadowMat,
      keyLight,
      hemiLight,
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pointer parallax + scroll-linked kinematics + click impulse
    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };
    const scrollTarget = { y: 0 };
    const scrollCurrent = { y: 0 };
    let pulseImpulse = 0;

    const onPointerMove = (e: PointerEvent) => {
      const box = container.getBoundingClientRect();
      if (box.width <= 0 || box.height <= 0) return;
      const nx = ((e.clientX - box.left) / box.width) * 2 - 1;
      const ny = ((e.clientY - box.top) / box.height) * 2 - 1;
      pointerTarget.x = THREE.MathUtils.clamp(nx, -1.2, 1.2);
      pointerTarget.y = THREE.MathUtils.clamp(ny, -1.2, 1.2);
    };

    const onPointerLeave = () => {
      pointerTarget.x = 0;
      pointerTarget.y = 0;
    };

    const onPointerDown = () => {
      if (!prefersReducedMotion) {
        pulseImpulse = 1.0;
      }
    };

    const onScroll = () => {
      const maxHeroScroll = Math.max(1, window.innerHeight * 0.9);
      scrollTarget.y = THREE.MathUtils.clamp(window.scrollY / maxHeroScroll, 0, 1);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    container.addEventListener("pointerleave", onPointerLeave, { passive: true });
    container.addEventListener("pointerdown", onPointerDown, { passive: true });
    onScroll();

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(200, Math.round(entry.contentRect.width));
        const h = Math.max(200, Math.round(entry.contentRect.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        if (prefersReducedMotion) {
          renderer.render(scene, camera);
        }
      }
    });
    resizeObserver.observe(container);

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync !== "function") {
        frameId = window.setTimeout(cb, 85);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const updateProbes = (elapsed: number, expandFactor: number) => {
      for (let i = 0; i < probeCount; i++) {
        const lane = i % 3;
        const speed = 0.55 + lane * 0.22;
        const angle = elapsed * speed + (i / probeCount) * Math.PI * 2;
        const rOrbit = (1.76 + lane * 0.16) * expandFactor;
        const tilt = lane === 0 ? 0.52 : lane === 1 ? -0.68 : 1.05;

        const x0 = Math.cos(angle) * rOrbit;
        const y0 = Math.sin(angle) * rOrbit * Math.cos(tilt);
        const z0 = Math.sin(angle) * rOrbit * Math.sin(tilt);

        _dummyObj.position.set(x0, y0, z0);
        _dummyObj.rotation.set(angle, angle * 0.7, 0);
        _dummyObj.scale.setScalar(0.85 + 0.25 * Math.sin(elapsed * 2.4 + i));
        _dummyObj.updateMatrix();
        probeInstanced.setMatrixAt(i, _dummyObj.matrix);
      }
      probeInstanced.instanceMatrix.needsUpdate = true;
    };

    const renderFrame = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();

      pointerCurrent.x = THREE.MathUtils.damp(pointerCurrent.x, pointerTarget.x, 4.4, delta);
      pointerCurrent.y = THREE.MathUtils.damp(pointerCurrent.y, pointerTarget.y, 4.4, delta);
      scrollCurrent.y = THREE.MathUtils.damp(scrollCurrent.y, scrollTarget.y, 5.2, delta);
      pulseImpulse = THREE.MathUtils.damp(pulseImpulse, 0, 3.6, delta);

      const tMotion = prefersReducedMotion ? 0 : elapsed;
      const breathY = prefersReducedMotion ? 0 : Math.sin(tMotion * 1.05) * 0.07;

      // Scroll-linked subtle orbital expansion + click spring feedback
      const expandFactor = 1 + scrollCurrent.y * 0.08 + pulseImpulse * 0.07;

      rootGroup.position.y = breathY;
      rootGroup.rotation.x = 0.22 + pointerCurrent.y * 0.26 + scrollCurrent.y * 0.35;
      rootGroup.rotation.y = -0.38 + pointerCurrent.x * 0.34 + tMotion * 0.14 + scrollCurrent.y * 0.55;
      rootGroup.rotation.z = 0.06 + Math.sin(tMotion * 0.45) * 0.04;

      // Inner silicon core & crystal prism counter-rotate smoothly
      coreGroup.rotation.y = -tMotion * 0.36 - pulseImpulse * 0.9;
      coreGroup.rotation.x = tMotion * 0.22;
      coreGroup.scale.setScalar(1 + pulseImpulse * 0.06);

      // Geodesic neural constellation rotates slowly in opposite yaw
      neuralGroup.rotation.y = tMotion * 0.11;
      neuralGroup.rotation.x = Math.sin(tMotion * 0.3) * 0.08;
      neuralGroup.scale.setScalar(expandFactor);

      // Precision Vernier astrolabe gimbals counter-rotate
      gimbalOuterGroup.rotation.z = -0.18 + tMotion * 0.18 + scrollCurrent.y * 0.45;
      gimbalInnerGroup.rotation.z = 0.42 - tMotion * 0.24 - scrollCurrent.y * 0.38;
      gimbalOuterGroup.scale.setScalar(1 + pulseImpulse * 0.04);

      updateProbes(tMotion, expandFactor);

      // Ground contact shadow responds to elevation
      const shadowScale = 1 - breathY * 0.32;
      shadowMesh.scale.set(shadowScale, shadowScale, 1);

      renderer.render(scene, camera);

      if (prefersReducedMotion) return;

      if (isSoftwareGl) {
        afterDraw(renderFrame);
      } else {
        frameId = requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      container.removeEventListener("pointerleave", onPointerLeave);
      container.removeEventListener("pointerdown", onPointerDown);
      envTarget.dispose();
      for (const item of disposables) {
        item.dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (fallback) {
    return (
      <div className={`relative flex items-center justify-center ${className}`} aria-hidden="true">
        <svg viewBox="0 0 360 360" className="h-full w-full max-w-[380px]">
          <circle
            cx="180"
            cy="180"
            r="132"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.24"
            strokeWidth="1.2"
          />
          <ellipse
            cx="180"
            cy="180"
            rx="154"
            ry="66"
            transform="rotate(-28 180 180)"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.22"
            strokeWidth="1"
          />
          <polygon
            points="180,96 252,138 252,222 180,264 108,222 108,138"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.34"
            strokeWidth="1.2"
          />
          <rect
            x="148"
            y="148"
            width="64"
            height="64"
            rx="10"
            fill={isDark ? "#1B1D24" : "#18191E"}
            stroke="#FF4D1C"
            strokeWidth="1.8"
          />
        </svg>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className={`relative cursor-grab select-none active:cursor-grabbing ${className}`}
    />
  );
};
