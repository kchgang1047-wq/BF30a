import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ASSEMBLY_GROUPS, PARTS_BOM, MESH_INFO, PART_CALLOUTS } from './data/parts.js';
import { createMaterials } from './scene/materials.js';
import { buildBF30Model } from './scene/buildBF30.js';
import { BF30Animator } from './scene/animation.js';

// =========================================================================
// 1. THREE.JS SCENE, RENDERER & STUDIO LIGHTING SETUP
// =========================================================================
const container = document.getElementById('viewer-canvas-wrap');

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.05, 80);
camera.position.set(-3.75, 1.48, 5.15);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
container.appendChild(renderer.domElement);

// Procedural Studio HDRI Environment for realistic metal & red plastic speculars
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.85;

// 3-Point Industrial Studio Lighting
const keyLight = new THREE.DirectionalLight(0xffffff, 2.3);
keyLight.position.set(-4.0, 5.5, 4.5);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.near = 1;
keyLight.shadow.camera.far = 16;
keyLight.shadow.camera.left = -2.8;
keyLight.shadow.camera.right = 2.8;
keyLight.shadow.camera.top = 2.8;
keyLight.shadow.camera.bottom = -2.8;
keyLight.shadow.bias = -0.0005;
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.95);
fillLight.position.set(4.5, 2.2, 3.0);
scene.add(fillLight);

const rimLight = new THREE.DirectionalLight(0xfca5a5, 0.85);
rimLight.position.set(1.5, 3.5, -4.5);
scene.add(rimLight);

const hemiLight = new THREE.HemisphereLight(0xf1f5f9, 0x1e293b, 0.45);
scene.add(hemiLight);

// =========================================================================
// 2. CAD TURNTABLE FLOOR GRID & SHADOW CATCHER
// =========================================================================
const floorY = -1.17;
const shadowFloor = new THREE.Mesh(
  new THREE.CircleGeometry(4.6, 64),
  new THREE.ShadowMaterial({ opacity: 0.36 })
);
shadowFloor.rotation.x = -Math.PI / 2;
shadowFloor.position.y = floorY;
shadowFloor.receiveShadow = true;
scene.add(shadowFloor);

const gridHelper = new THREE.GridHelper(6.4, 32, 0x3b4861, 0x1e2738);
gridHelper.position.y = floorY - 0.002;
gridHelper.material.transparent = true;
gridHelper.material.opacity = 0.48;
scene.add(gridHelper);

// Subtle circular CAD turntable ring
const ringGeo = new THREE.RingGeometry(1.58, 1.605, 96);
const ringMat = new THREE.MeshBasicMaterial({ color: 0xe1262e, side: THREE.DoubleSide, transparent: true, opacity: 0.42 });
const ringMesh = new THREE.Mesh(ringGeo, ringMat);
ringMesh.rotation.x = -Math.PI / 2;
ringMesh.position.y = floorY + 0.001;
scene.add(ringMesh);

// =========================================================================
// 3. BUILD JITOOL BF30 MODEL & ANIMATION RIG
// =========================================================================
const materials = createMaterials();
const { root: bf30Root, assemblies, animRefs } = buildBF30Model(materials);
scene.add(bf30Root);

const animator = new BF30Animator(assemblies, animRefs);

// Store original material parameters for clean X-Ray / Wireframe / Highlight toggling
const originalMatStates = new Map();
bf30Root.traverse((obj) => {
  if (obj.isMesh) {
    // Clone material per mesh so highlighting or X-Ray on body shells never leaks onto unrelated parts
    obj.material = obj.material.clone();
    originalMatStates.set(obj, {
      transparent: obj.material.transparent,
      opacity: obj.material.opacity,
      depthWrite: obj.material.depthWrite,
      wireframe: obj.material.wireframe,
      emissive: obj.material.emissive ? obj.material.emissive.clone() : null,
      emissiveIntensity: obj.material.emissiveIntensity || 0
    });
  }
});

// =========================================================================
// 4. ORBIT CONTROLS & CAMERA PRESETS
// =========================================================================
const CAM_PRESETS = {
  hero: { pos: [-3.75, 1.48, 5.15], target: [0.14, -0.04, 0] },
  left: { pos: [0.12, 0.0, 5.95], target: [0.12, -0.04, 0] },
  right: { pos: [0.12, 0.0, -5.95], target: [0.12, -0.04, 0] },
  front: { pos: [-5.85, 0.2, 0.55], target: [-0.08, -0.04, 0] },
  top: { pos: [0.05, 6.2, 0.75], target: [0.05, -0.04, 0] },
  internal: { pos: [-0.45, 1.25, 3.65], target: [-0.08, 0.36, 0] }
};

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.065;
const isMobileView = () => window.innerWidth <= 768;

function getAdaptivePreset(name) {
  const base = CAM_PRESETS[name] || CAM_PRESETS.hero;
  const aspect = window.innerWidth / Math.max(window.innerHeight, 1);
  if (!isMobileView() && aspect >= 0.85) {
    return { pos: [...base.pos], target: [...base.target] };
  }
  // Portrait / mobile: center X cleanly and pull camera back so entire BF30 fits with comfortable margin
  const zoomScale = aspect < 0.85 ? Math.min(1.75, Math.max(1.22, 0.96 / Math.max(aspect, 0.45))) : 1.12;
  const sheetOpen = document.body.classList.contains('mobile-sheet-open');
  const tx = -0.06;
  const ty = sheetOpen ? -0.78 : -0.06;
  const tz = base.target[2];
  const dx = (base.pos[0] - base.target[0]) * zoomScale;
  const dy = (base.pos[1] - base.target[1]) * zoomScale;
  const dz = (base.pos[2] - base.target[2]) * zoomScale;
  return {
    pos: [tx + dx, ty + dy, tz + dz],
    target: [tx, ty, tz]
  };
}

const initPreset = getAdaptivePreset('hero');
camera.position.set(...initPreset.pos);
controls.minDistance = 1.6;
controls.maxDistance = 16.5;
controls.target.set(...initPreset.target);
controls.update();

let camTransition = null;
function flyCameraTo(posArr, targetArr, duration = 0.55) {
  camTransition = {
    startPos: camera.position.clone(),
    endPos: new THREE.Vector3(...posArr),
    startTarget: controls.target.clone(),
    endTarget: new THREE.Vector3(...targetArr),
    elapsed: 0,
    duration
  };
}

// Cancel transition if user starts dragging manually
controls.addEventListener('start', () => {
  camTransition = null;
});

// =========================================================================
// 5. VIEW MODES (SOLID, CUTAWAY, X-RAY, WIREFRAME) & SELECTION HIGHLIGHT
// =========================================================================
let currentViewMode = 'solid';
let selectedMeshKey = null;
let selectedPartNo = null;
let hoveredMeshKey = null;
let showCallouts = true;

const OUTER_SHELL_KEYS = new Set(['bodyL', 'bodyR', 'bodyCover', 'magCover']);

function applyVisualStates() {
  for (const [key, assy] of Object.entries(assemblies)) {
    const isShell = OUTER_SHELL_KEYS.has(key);
    const isCutawayHidden = currentViewMode === 'cutaway' && (key === 'bodyL' || key === 'beltHook');
    assy.group.visible = !isCutawayHidden;

    assy.group.traverse((obj) => {
      if (!obj.isMesh) return;
      const orig = originalMatStates.get(obj);
      if (!orig) return;

      const mat = obj.material;
      mat.wireframe = currentViewMode === 'wireframe';

      if (currentViewMode === 'xray' && isShell) {
        mat.transparent = true;
        mat.opacity = 0.18;
        mat.depthWrite = false;
      } else {
        mat.transparent = orig.transparent;
        mat.opacity = orig.opacity;
        mat.depthWrite = orig.depthWrite;
      }

      // Highlight selected or hovered assembly (preserving LEDs)
      if (mat.emissive && key !== 'workLed') {
        if (key === selectedMeshKey) {
          mat.emissive.setHex(0x0ea5e9);
          mat.emissiveIntensity = 0.42;
        } else if (key === hoveredMeshKey) {
          mat.emissive.setHex(0x38bdf8);
          mat.emissiveIntensity = 0.18;
        } else {
          mat.emissive.copy(orig.emissive);
          mat.emissiveIntensity = orig.emissiveIntensity;
        }
      }
      mat.needsUpdate = true;
    });
  }
}

function setViewMode(mode) {
  currentViewMode = mode;
  document.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });
  applyVisualStates();
}

// =========================================================================
// 6. PART SELECTION, HUD INSPECTOR & 91-PART BOM EXPLORER
// =========================================================================
const hudEl = document.getElementById('inspector-hud');
const hudGroupEl = document.getElementById('hud-group');
const hudTitleEl = document.getElementById('hud-title');
const hudCodesEl = document.getElementById('hud-codes');
const hudDescEl = document.getElementById('hud-desc');
const tooltipEl = document.getElementById('hover-tooltip');

function selectAssembly(meshKey, { focusCamera = false, specificPart = null, scrollToBom = false } = {}) {
  selectedMeshKey = meshKey;
  selectedPartNo = specificPart ? specificPart.no : null;
  applyVisualStates();
  syncCalloutActiveStates();

  // Sync BOM row highlighting
  document.querySelectorAll('.bom-item').forEach((el) => {
    const isExact = selectedPartNo !== null && Number(el.dataset.partNo) === selectedPartNo;
    el.classList.toggle('selected', el.dataset.meshKey === meshKey);
    el.classList.toggle('exact-hit', isExact);
  });

  if (scrollToBom && specificPart) {
    // Ensure right drawer is open and showing BOM tab (on mobile, close controls sheet cleanly)
    if (isMobileView()) {
      openMobileSheet('bom');
    } else if (rightDrawer.classList.contains('collapsed')) {
      rightDrawer.classList.remove('collapsed');
      btnToggleDrawer.classList.add('active');
    }
    document.querySelectorAll('.drawer-tab').forEach((t) => {
      t.classList.toggle('active', t.dataset.tab === 'bom');
    });
    document.getElementById('tab-bom').style.display = 'flex';
    document.getElementById('tab-specs').style.display = 'none';

    // If current filter/search hides this part, reset filters so it is guaranteed visible
    let targetRow = bomListEl.querySelector(`.bom-item[data-part-no="${specificPart.no}"]`);
    if (!targetRow) {
      bomSearchEl.value = '';
      activeGroupFilter = 'all';
      renderGroupChips();
      renderBomList();
      targetRow = bomListEl.querySelector(`.bom-item[data-part-no="${specificPart.no}"]`);
    }
    if (targetRow) {
      // Re-trigger flash animation cleanly
      targetRow.classList.remove('exact-hit');
      void targetRow.offsetWidth;
      targetRow.classList.add('exact-hit');
      targetRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  if (!meshKey || !MESH_INFO[meshKey]) {
    hudEl.classList.remove('visible');
    document.body.classList.remove('hud-open');
    return;
  }

  const info = MESH_INFO[meshKey];
  const grp = ASSEMBLY_GROUPS[info.group];
  hudGroupEl.textContent = grp ? grp.name : '어셈블리';
  hudTitleEl.textContent = specificPart ? `#${specificPart.no} ${specificPart.name}  —  ${info.title}` : info.title;
  hudCodesEl.textContent = specificPart
    ? `PART NO: ${specificPart.partNo}  |  QTY: ${specificPart.qty}  ·  어셈블리: ${info.partNos.join(', ')}`
    : `관련 부품번호: ${info.partNos.join('  ·  ')}`;
  hudDescEl.textContent = info.summary;
  hudEl.classList.add('visible');
  document.body.classList.add('hud-open');

  // If user selected an internal part while in solid mode, gently switch to cutaway so they can see it!
  if (focusCamera) {
    const isInternal = !OUTER_SHELL_KEYS.has(meshKey) && !['noseGuide', 'contactArm', 'magA', 'magB', 'magEndCap', 'clickLever', 'batteryPack', 'beltHook', 'ledPanel'].includes(meshKey);
    if (isInternal && currentViewMode === 'solid' && animator.targetExplode < 0.25) {
      setViewMode('cutaway');
    }
    const assy = assemblies[meshKey];
    if (assy) {
      const worldCenter = assy.focusPoint.clone().add(assy.group.position);
      const mobileScale = isMobileView() ? 1.45 : 1.0;
      const offset = new THREE.Vector3(-1.35 * mobileScale, 0.55 * mobileScale, 2.05 * mobileScale);
      const yShift = isMobileView() && document.body.classList.contains('mobile-sheet-open') ? -0.45 : 0;
      flyCameraTo(
        [worldCenter.x + offset.x, worldCenter.y + offset.y + yShift, worldCenter.z + offset.z],
        [worldCenter.x, worldCenter.y + yShift, worldCenter.z],
        0.55
      );
    }
  }
}

document.getElementById('hud-close').addEventListener('click', () => selectAssembly(null));

// Build 91-Part Official BOM UI
const bomListEl = document.getElementById('bom-list');
const bomSearchEl = document.getElementById('bom-search');
const groupChipsEl = document.getElementById('group-chips');
let activeGroupFilter = 'all';

function renderGroupChips() {
  const chips = [{ id: 'all', name: '전체 (91)' }, ...Object.values(ASSEMBLY_GROUPS).filter((g) => g.id !== 'battery')];
  groupChipsEl.innerHTML = '';
  chips.forEach((c) => {
    const btn = document.createElement('button');
    btn.className = `chip ${activeGroupFilter === c.id ? 'active' : ''}`;
    btn.textContent = c.name;
    btn.addEventListener('click', () => {
      activeGroupFilter = c.id;
      renderGroupChips();
      renderBomList();
    });
    groupChipsEl.appendChild(btn);
  });
}

function renderBomList() {
  const q = bomSearchEl.value.trim().toLowerCase();
  bomListEl.innerHTML = '';

  const filtered = PARTS_BOM.filter((p) => {
    if (activeGroupFilter !== 'all' && p.group !== activeGroupFilter) return false;
    if (!q) return true;
    return (
      String(p.no).includes(q) ||
      p.name.toLowerCase().includes(q) ||
      p.partNo.toLowerCase().includes(q)
    );
  });

  filtered.forEach((p) => {
    const isExact = selectedPartNo !== null && selectedPartNo === p.no;
    const row = document.createElement('div');
    row.className = `bom-item ${selectedMeshKey === p.meshKey ? 'selected' : ''} ${isExact ? 'exact-hit' : ''}`;
    row.dataset.meshKey = p.meshKey;
    row.dataset.partNo = String(p.no);
    row.innerHTML = `
      <div class="bom-no">${p.no}</div>
      <div class="bom-info">
        <div class="bom-name">${p.name}</div>
        <div class="bom-code">${p.partNo}</div>
      </div>
      <div class="bom-qty">×${p.qty}</div>
    `;
    row.addEventListener('click', () => {
      selectAssembly(p.meshKey, { focusCamera: true, specificPart: p, scrollToBom: false });
    });
    bomListEl.appendChild(row);
  });

  if (filtered.length === 0) {
    bomListEl.innerHTML = '<div style="text-align:center;padding:24px;color:var(--text-dim);font-size:12px;">검색 결과가 없습니다.</div>';
  }
}

bomSearchEl.addEventListener('input', renderBomList);
renderGroupChips();
renderBomList();

// =========================================================================
// 6B. 3D PROJECTED PART NUMBER CALLOUTS (WITH SVG LEADER LINES -> BOM JUMP)
// =========================================================================
const calloutLayerEl = document.getElementById('callout-layer');
const calloutSvgEl = document.getElementById('callout-lines');
const SVG_NS = 'http://www.w3.org/2000/svg';
const bomByNo = new Map(PARTS_BOM.map((p) => [p.no, p]));
const calloutItems = [];

PART_CALLOUTS.forEach((cfg) => {
  const assy = assemblies[cfg.meshKey];
  const bomPart = bomByNo.get(cfg.no);
  if (!assy || !bomPart) return;

  // Attach anchor directly to moving sub-group for sliding parts like magB & contactArm
  let parentObj = assy.group;
  if (cfg.meshKey === 'magB' && animRefs.magBSlide) parentObj = animRefs.magBSlide;
  if (cfg.meshKey === 'contactArm' && animRefs.contactSlide) parentObj = animRefs.contactSlide;

  const anchorObj = new THREE.Object3D();
  anchorObj.position.set(...cfg.anchor);
  parentObj.add(anchorObj);

  const labelObj = new THREE.Object3D();
  labelObj.position.set(
    cfg.anchor[0] + cfg.offset[0],
    cfg.anchor[1] + cfg.offset[1],
    cfg.anchor[2] + cfg.offset[2]
  );
  parentObj.add(labelObj);

  // DOM Badge Button
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `callout-pin ${cfg.layer === 'interior' ? 'interior' : ''}`;
  btn.textContent = String(cfg.no);
  btn.title = `#${cfg.no} ${bomPart.name} (${bomPart.partNo})`;

  btn.addEventListener('pointerenter', (e) => {
    hoveredMeshKey = cfg.meshKey;
    applyVisualStates();
    tooltipEl.textContent = `#${cfg.no} ${bomPart.name}  ·  ${bomPart.partNo}`;
    tooltipEl.style.left = `${e.clientX + 14}px`;
    tooltipEl.style.top = `${e.clientY + 14}px`;
    tooltipEl.style.display = 'block';
  });

  btn.addEventListener('pointermove', (e) => {
    tooltipEl.style.left = `${e.clientX + 14}px`;
    tooltipEl.style.top = `${e.clientY + 14}px`;
  });

  btn.addEventListener('pointerleave', () => {
    if (hoveredMeshKey === cfg.meshKey) {
      hoveredMeshKey = null;
      applyVisualStates();
    }
    tooltipEl.style.display = 'none';
  });

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    selectAssembly(cfg.meshKey, { focusCamera: false, specificPart: bomPart, scrollToBom: true });
  });

  calloutLayerEl.appendChild(btn);

  // SVG Leader Line + Surface Anchor Dot
  const line = document.createElementNS(SVG_NS, 'line');
  if (cfg.layer === 'interior') line.classList.add('interior');
  calloutSvgEl.appendChild(line);

  const dot = document.createElementNS(SVG_NS, 'circle');
  dot.setAttribute('r', '2.8');
  dot.classList.add('anchor-dot');
  if (cfg.layer === 'interior') dot.classList.add('interior');
  calloutSvgEl.appendChild(dot);

  calloutItems.push({ cfg, assy, bomPart, anchorObj, labelObj, btn, line, dot });
});

function syncCalloutActiveStates() {
  for (const item of calloutItems) {
    const isActive =
      (selectedPartNo !== null && selectedPartNo === item.cfg.no) ||
      (selectedPartNo === null && selectedMeshKey === item.cfg.meshKey);
    item.btn.classList.toggle('active', isActive);
    item.line.classList.toggle('active', isActive);
    item.dot.classList.toggle('active', isActive);
  }
}

const _projAnchor = new THREE.Vector3();
const _projLabel = new THREE.Vector3();

function updateCallouts() {
  const showInterior = currentViewMode !== 'solid' || animator.currentExplode > 0.14;
  const w = window.innerWidth;
  const h = window.innerHeight;
  const camZ = camera.position.z;

  for (const item of calloutItems) {
    const visible =
      showCallouts &&
      item.assy.group.visible &&
      (item.cfg.layer === 'exterior' || showInterior);

    if (!visible) {
      item.btn.style.display = 'none';
      item.line.style.display = 'none';
      item.dot.style.display = 'none';
      continue;
    }

    item.anchorObj.getWorldPosition(_projAnchor).project(camera);
    item.labelObj.getWorldPosition(_projLabel).project(camera);

    // Hide if behind camera
    if (_projAnchor.z > 1 || _projLabel.z > 1) {
      item.btn.style.display = 'none';
      item.line.style.display = 'none';
      item.dot.style.display = 'none';
      continue;
    }

    const ax = (_projAnchor.x * 0.5 + 0.5) * w;
    const ay = (-_projAnchor.y * 0.5 + 0.5) * h;
    const lx = (_projLabel.x * 0.5 + 0.5) * w;
    const ly = (-_projLabel.y * 0.5 + 0.5) * h;

    // Dim pins strictly mounted on the far side of the tool when viewed from the opposite side
    const isBackfacing =
      currentViewMode === 'solid' &&
      animator.currentExplode < 0.12 &&
      ((item.cfg.side === 1 && camZ < -0.6) || (item.cfg.side === -1 && camZ > 0.6));

    item.btn.classList.toggle('backfacing', isBackfacing);
    item.btn.style.display = 'inline-flex';
    item.btn.style.left = `${lx}px`;
    item.btn.style.top = `${ly}px`;

    const lineOpacity = isBackfacing ? '0.2' : '1';
    item.line.style.display = 'block';
    item.line.style.opacity = lineOpacity;
    item.line.setAttribute('x1', ax.toFixed(1));
    item.line.setAttribute('y1', ay.toFixed(1));
    item.line.setAttribute('x2', lx.toFixed(1));
    item.line.setAttribute('y2', ly.toFixed(1));

    item.dot.style.display = 'block';
    item.dot.style.opacity = lineOpacity;
    item.dot.setAttribute('cx', ax.toFixed(1));
    item.dot.setAttribute('cy', ay.toFixed(1));
  }
}

// =========================================================================
// 7. RAYCASTER FOR 3D PART HOVER & CLICK SELECTION
// =========================================================================
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let pointerDownPos = { x: 0, y: 0 };

function getHitMeshKey(clientX, clientY) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  const visibleMeshes = [];
  for (const assy of Object.values(assemblies)) {
    if (!assy.group.visible) continue;
    // In X-Ray mode, let users pick internal components right through outer translucent shells!
    if (currentViewMode === 'xray' && OUTER_SHELL_KEYS.has(assy.key)) continue;
    assy.group.traverse((child) => {
      if (child.isMesh) visibleMeshes.push(child);
    });
  }

  const hits = raycaster.intersectObjects(visibleMeshes, false);
  if (hits.length > 0) {
    return hits[0].object.userData.meshKey || null;
  }
  return null;
}

renderer.domElement.addEventListener('pointerdown', (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener('pointermove', (e) => {
  const hitKey = getHitMeshKey(e.clientX, e.clientY);
  if (hitKey !== hoveredMeshKey) {
    hoveredMeshKey = hitKey;
    applyVisualStates();
  }
  if (hitKey && MESH_INFO[hitKey]) {
    renderer.domElement.style.cursor = 'pointer';
    tooltipEl.textContent = MESH_INFO[hitKey].title;
    tooltipEl.style.left = `${e.clientX + 14}px`;
    tooltipEl.style.top = `${e.clientY + 14}px`;
    tooltipEl.style.display = 'block';
  } else {
    renderer.domElement.style.cursor = 'grab';
    tooltipEl.style.display = 'none';
  }
});

renderer.domElement.addEventListener('pointerup', (e) => {
  const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (dist > 5) return; // User was orbiting, not clicking
  const hitKey = getHitMeshKey(e.clientX, e.clientY);
  if (!hitKey && isMobileView() && document.body.classList.contains('mobile-sheet-open')) {
    openMobileSheet(null);
    return;
  }
  const matchingCallout = PART_CALLOUTS.find((c) => c.meshKey === hitKey);
  const primaryPart = matchingCallout ? bomByNo.get(matchingCallout.no) : PARTS_BOM.find((p) => p.meshKey === hitKey);
  selectAssembly(hitKey, { focusCamera: false, specificPart: primaryPart || null, scrollToBom: Boolean(primaryPart) });
});

// =========================================================================
// 8. UI CONTROLS BINDING
// =========================================================================
// View Mode Buttons
document.querySelectorAll('[data-mode]').forEach((btn) => {
  btn.addEventListener('click', () => setViewMode(btn.dataset.mode));
});

// Explode Slider
const explodeSlider = document.getElementById('explode-slider');
const explodeValEl = document.getElementById('explode-val');
explodeSlider.addEventListener('input', () => {
  const pct = Number(explodeSlider.value);
  explodeValEl.textContent = `${pct}%`;
  animator.setExplode(pct / 100);
});

// Camera Preset Buttons
document.querySelectorAll('[data-cam]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const camKey = btn.dataset.cam;
    if (CAM_PRESETS[camKey]) {
      if (camKey === 'internal' && currentViewMode === 'solid') {
        setViewMode('cutaway');
      }
      const p = getAdaptivePreset(camKey);
      flyCameraTo(p.pos, p.target);
    }
  });
});

document.getElementById('btn-reset-cam').addEventListener('click', () => {
  const p = getAdaptivePreset('hero');
  flyCameraTo(p.pos, p.target);
});

// Simulation Controls
const nailCounterEl = document.getElementById('nail-counter');
const magStatusEl = document.getElementById('mag-status');
const batStatusEl = document.getElementById('bat-status');
const ledStatusEl = document.getElementById('led-status');

animator.onNailCountChange = (count) => {
  nailCounterEl.textContent = `${count} / 100`;
};

function handleFire() {
  if (animator.batteryDetached) {
    batStatusEl.textContent = '배터리 필요!';
    setTimeout(() => { batStatusEl.textContent = '분리됨'; }, 1200);
    return;
  }
  animator.triggerFire();
}

document.getElementById('btn-fire').addEventListener('click', handleFire);

document.getElementById('btn-mag').addEventListener('click', (e) => {
  const isOpen = animator.toggleMagazine();
  magStatusEl.textContent = isOpen ? '열림 (100발)' : '닫힘';
  e.currentTarget.classList.toggle('active', isOpen);
});

document.getElementById('btn-battery').addEventListener('click', (e) => {
  const detached = animator.toggleBattery();
  batStatusEl.textContent = detached ? '분리됨' : '장착';
  e.currentTarget.classList.toggle('active', detached);
});

document.getElementById('btn-led').addEventListener('click', (e) => {
  const on = animator.toggleWorkLed();
  ledStatusEl.textContent = on ? 'ON' : 'OFF';
  e.currentTarget.classList.toggle('active', on);
});

// Spacebar shortcut to fire nail
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && document.activeElement.tagName !== 'INPUT') {
    e.preventDefault();
    handleFire();
  }
});

// Top bar toggles: Callouts, Auto-Rotate, Studio Theme, Drawer, 2D Blueprint Modal
const btnCallouts = document.getElementById('btn-callouts');
btnCallouts.addEventListener('click', () => {
  showCallouts = !showCallouts;
  btnCallouts.classList.toggle('active', showCallouts);
  btnCallouts.textContent = showCallouts ? '부품 번호 ON' : '부품 번호 OFF';
  updateCallouts();
});

const btnAutoRotate = document.getElementById('btn-autorotate');
btnAutoRotate.addEventListener('click', () => {
  controls.autoRotate = !controls.autoRotate;
  controls.autoRotateSpeed = 1.6;
  btnAutoRotate.classList.toggle('active', controls.autoRotate);
});

const btnTheme = document.getElementById('btn-theme');
let isLightStudio = false;
btnTheme.addEventListener('click', () => {
  isLightStudio = !isLightStudio;
  container.classList.toggle('light-studio', isLightStudio);
  btnTheme.textContent = isLightStudio ? '스튜디오 어둡게' : '스튜디오 밝게';
  gridHelper.material.opacity = isLightStudio ? 0.25 : 0.48;
});

const leftDock = document.getElementById('left-dock');
const rightDrawer = document.getElementById('right-drawer');
const btnToggleDrawer = document.getElementById('btn-toggle-drawer');
const mBtnControls = document.getElementById('m-btn-controls');
const mBtnBom = document.getElementById('m-btn-bom');
const mBtnFire = document.getElementById('m-btn-fire');
const mBtnBlueprint = document.getElementById('m-btn-blueprint');

function openMobileSheet(sheet) {
  const prevOpen = document.body.classList.contains('mobile-sheet-open');
  const openControls = sheet === 'controls';
  const openBom = sheet === 'bom';

  leftDock.classList.toggle('mobile-open', openControls);
  rightDrawer.classList.toggle('mobile-open', openBom);
  rightDrawer.classList.toggle('collapsed', !openBom);
  btnToggleDrawer.classList.toggle('active', openBom);
  mBtnControls.classList.toggle('active', openControls);
  mBtnBom.classList.toggle('active', openBom);

  const nowOpen = openControls || openBom;
  document.body.classList.toggle('mobile-sheet-open', nowOpen);

  // Smoothly shift 3D BF30 upward into upper visible viewport half when bottom sheet opens on mobile!
  if (isMobileView() && prevOpen !== nowOpen) {
    const p = getAdaptivePreset('hero');
    flyCameraTo(p.pos, p.target, 0.38);
  }
}

// Start with clean full-screen 3D view on smartphones!
if (isMobileView()) {
  rightDrawer.classList.add('collapsed');
  rightDrawer.classList.remove('mobile-open');
  btnToggleDrawer.classList.remove('active');
}

btnToggleDrawer.addEventListener('click', () => {
  if (isMobileView()) {
    const willOpen = !rightDrawer.classList.contains('mobile-open');
    openMobileSheet(willOpen ? 'bom' : null);
  } else {
    const collapsed = rightDrawer.classList.toggle('collapsed');
    btnToggleDrawer.classList.toggle('active', !collapsed);
  }
});

mBtnFire.addEventListener('click', handleFire);
mBtnControls.addEventListener('click', () => {
  const willOpen = !leftDock.classList.contains('mobile-open');
  openMobileSheet(willOpen ? 'controls' : null);
});
mBtnBom.addEventListener('click', () => {
  const willOpen = !rightDrawer.classList.contains('mobile-open');
  openMobileSheet(willOpen ? 'bom' : null);
});
mBtnBlueprint.addEventListener('click', () => {
  openMobileSheet(null);
  modalBackdrop.classList.add('open');
});
document.getElementById('btn-close-controls').addEventListener('click', () => openMobileSheet(null));
document.getElementById('btn-close-drawer').addEventListener('click', () => openMobileSheet(null));

// Drawer Tabs (BOM vs Specs)
document.querySelectorAll('.drawer-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.drawer-tab').forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    const isBom = tab.dataset.tab === 'bom';
    document.getElementById('tab-bom').style.display = isBom ? 'flex' : 'none';
    document.getElementById('tab-specs').style.display = isBom ? 'none' : 'flex';
  });
});

// 2D Blueprint & Part List Modal
const modalBackdrop = document.getElementById('blueprint-modal');
const modalImg = document.getElementById('modal-img');
const modalTabDiagram = document.getElementById('modal-tab-diagram');
const modalTabPartlist = document.getElementById('modal-tab-partlist');
const modalZoomLabel = document.getElementById('modal-zoom-label');
let modalZoom = 100;

function updateModalZoom() {
  modalImg.style.transform = `scale(${modalZoom / 100})`;
  modalZoomLabel.textContent = `${modalZoom}%`;
}

document.getElementById('btn-blueprint').addEventListener('click', () => {
  modalBackdrop.classList.add('open');
});
document.getElementById('modal-close').addEventListener('click', () => {
  modalBackdrop.classList.remove('open');
});
modalBackdrop.addEventListener('click', (e) => {
  if (e.target === modalBackdrop) modalBackdrop.classList.remove('open');
});

modalTabDiagram.addEventListener('click', () => {
  modalImg.src = './assets/BF30 EXPLODED OF DIAGRAM (2024.07.09).png';
  modalTabDiagram.classList.add('active');
  modalTabPartlist.classList.remove('active');
  modalZoom = 100;
  updateModalZoom();
});
modalTabPartlist.addEventListener('click', () => {
  modalImg.src = './assets/BF30 Part List (2024.07.09).png';
  modalTabPartlist.classList.add('active');
  modalTabDiagram.classList.remove('active');
  modalZoom = 100;
  updateModalZoom();
});

document.getElementById('modal-zoom-in').addEventListener('click', () => {
  modalZoom = Math.min(240, modalZoom + 20);
  updateModalZoom();
});
document.getElementById('modal-zoom-out').addEventListener('click', () => {
  modalZoom = Math.max(60, modalZoom - 20);
  updateModalZoom();
});

// =========================================================================
// 9. RESIZE & MAIN RENDER LOOP
// =========================================================================
let wasMobileLayout = isMobileView();
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);

  const nowMobile = isMobileView();
  if (nowMobile !== wasMobileLayout) {
    wasMobileLayout = nowMobile;
    if (nowMobile) {
      openMobileSheet(null);
    } else {
      leftDock.classList.remove('mobile-open');
      rightDrawer.classList.remove('mobile-open');
      rightDrawer.classList.remove('collapsed');
      btnToggleDrawer.classList.add('active');
      document.body.classList.remove('mobile-sheet-open');
    }
    const p = getAdaptivePreset('hero');
    flyCameraTo(p.pos, p.target, 0.35);
  }
});

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  animator.update(dt);

  if (camTransition) {
    camTransition.elapsed += dt;
    const t = Math.min(1, camTransition.elapsed / camTransition.duration);
    const ease = 1 - Math.pow(1 - t, 3);
    camera.position.lerpVectors(camTransition.startPos, camTransition.endPos, ease);
    controls.target.lerpVectors(camTransition.startTarget, camTransition.endTarget, ease);
    if (t >= 1) camTransition = null;
  }

  controls.update();
  scene.updateMatrixWorld();
  updateCallouts();
  renderer.render(scene, camera);
}

animate();
