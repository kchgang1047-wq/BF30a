import * as THREE from 'three';

function tagAssembly(group, meshKey) {
  group.userData.meshKey = meshKey;
  group.traverse((child) => {
    if (child.isMesh) {
      child.userData.meshKey = meshKey;
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  return group;
}

function createHelicalSpring({
  radius = 0.12,
  length = 0.85,
  turns = 16,
  wireRadius = 0.017,
  axis = 'y',
  tubularSegments = 180,
  radialSegments = 8
}) {
  const pts = [];
  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    const angle = t * turns * Math.PI * 2;
    const posAlong = (t - 0.5) * length;
    const c = Math.cos(angle) * radius;
    const s = Math.sin(angle) * radius;
    if (axis === 'x') pts.push(new THREE.Vector3(posAlong, c, s));
    else pts.push(new THREE.Vector3(c, posAlong, s));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, tubularSegments, wireRadius, radialSegments, false);
}

function createSpurGear({
  outerRadius = 0.165,
  rootRadius = 0.14,
  teeth = 26,
  thickness = 0.04,
  boreRadius = 0.038,
  holeCount = 6,
  holeDist = 0.088,
  holeRadius = 0.022
}) {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.35;
    const a3 = a0 + step * 0.65;
    const a4 = a0 + step * 0.78;
    const p0x = Math.cos(a0) * rootRadius;
    const p0y = Math.sin(a0) * rootRadius;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);
    shape.lineTo(Math.cos(a1) * rootRadius, Math.sin(a1) * rootRadius);
    shape.lineTo(Math.cos(a2) * outerRadius, Math.sin(a2) * outerRadius);
    shape.lineTo(Math.cos(a3) * outerRadius, Math.sin(a3) * outerRadius);
    shape.lineTo(Math.cos(a4) * rootRadius, Math.sin(a4) * rootRadius);
  }
  shape.closePath();

  const bore = new THREE.Path();
  bore.absarc(0, 0, boreRadius, 0, Math.PI * 2, true);
  shape.holes.push(bore);

  for (let h = 0; h < holeCount; h++) {
    const ang = (h / holeCount) * Math.PI * 2;
    const hole = new THREE.Path();
    hole.absarc(Math.cos(ang) * holeDist, Math.sin(ang) * holeDist, holeRadius, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 2
  });
  geo.translate(0, 0, -thickness / 2);
  return geo;
}

function createExtrudedShape(points, depth, bevel = 0.022, zOffset = 0) {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    const p = points[i];
    if (p.length === 4) shape.quadraticCurveTo(p[0], p[1], p[2], p[3]);
    else shape.lineTo(p[0], p[1]);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 20
  });
  geo.translate(0, 0, zOffset);
  return geo;
}

function createSocketBolt(radius, matChrome, matDark) {
  const g = new THREE.Group();
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.15, radius * 1.15, radius * 0.45, 16), matChrome);
  collar.rotation.x = Math.PI / 2;
  g.add(collar);
  const socket = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.56, radius * 0.56, radius * 0.25, 6), matDark);
  socket.rotation.x = Math.PI / 2;
  socket.position.z = radius * 0.2;
  g.add(socket);
  return g;
}

/**
 * Build one symmetrical half of the TRUE CATALOG-ACCURATE JITOOL BF30 Body (side = +1 Body L, -1 Body R)
 * Directly modeled from JITOOL Catalog Page 14 (BF30 & BF30/422):
 *  - Tall slim MATTE-BLACK vertical front column (behind silver magazine) with vertical ribbed grilles
 *  - Compact tapered JITOOL RED upper-rear head with horizontal JITOOL badge
 *  - Wide OPEN D-shaped handle window (zero obstruction between column and grip!)
 *  - Slender ergonomic curved pistol grip with RED side/rear inlay & horizontal black rubber grip ribs
 *  - Contoured black battery dock uniting column & handle
 */
function buildBodyHalf(side, mats) {
  const group = new THREE.Group();
  const isLeft = side > 0;
  const s = side;

  // =========================================================================
  // A. TALL SLIM MATTE-BLACK VERTICAL MAIN COLUMN (behind silver magazine)
  // =========================================================================
  const colPts = [
    [-0.82, 1.02],
    [-0.76, 1.12, -0.60, 1.12],
    [-0.32, 1.10],
    [-0.22, 1.06, -0.22, 0.90],
    [-0.24, -0.56],
    [-0.20, -0.66, -0.30, -0.74],
    [-0.78, -0.74],
    [-0.83, -0.64, -0.82, 1.02]
  ];
  const colDepth = 0.225;
  const colGeo = createExtrudedShape(colPts, colDepth, 0.032, isLeft ? 0.003 : -colDepth - 0.003);
  group.add(new THREE.Mesh(colGeo, mats.bodyCharcoal));

  // Stepped dark slate outer architectural shell panel on the black vertical column
  const colOuterPts = [
    [-0.76, 0.88],
    [-0.32, 0.88],
    [-0.30, -0.52],
    [-0.76, -0.52]
  ];
  const colOuterGeo = createExtrudedShape(colOuterPts, 0.035, 0.016, isLeft ? 0.222 : -0.257);
  group.add(new THREE.Mesh(colOuterGeo, mats.bodySlate));

  // Iconic Vertical Ribbed / Louvered Grille Texture along the Black Front Column (visible in catalog!)
  for (let i = 0; i < 12; i++) {
    const ry = 0.72 - i * 0.095;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.032, 0.022), mats.icBlack);
    rib.position.set(-0.54, ry, s * 0.264);
    group.add(rib);
  }
  // Vertical channel divider bisecting the horizontal ribs like the real BF30 molding
  const vDivider = new THREE.Mesh(new THREE.BoxGeometry(0.036, 1.24, 0.024), mats.bodyCharcoal);
  vDivider.position.set(-0.54, 0.20, s * 0.265);
  group.add(vDivider);

  // =========================================================================
  // B. COMPACT TAPERED JITOOL RED UPPER-REAR HEAD (over trigger & handle!)
  // =========================================================================
  const redHeadPts = [
    [-0.30, 0.96],
    [-0.24, 1.08, -0.06, 1.11],
    [0.64, 1.16],
    [0.82, 1.16, 0.86, 0.98],
    [0.84, 0.74, 0.72, 0.62],
    [0.56, 0.56],
    [0.44, 0.62, 0.28, 0.62],
    [-0.28, 0.60],
    [-0.34, 0.66, -0.30, 0.96]
  ];
  const headDepth = 0.235;
  const headGeo = createExtrudedShape(redHeadPts, headDepth, 0.036, isLeft ? 0.003 : -headDepth - 0.003);
  group.add(new THREE.Mesh(headGeo, mats.jitoolRed));

  // Sculpted upper red side bevel cheek
  const cheekPts = [
    [-0.18, 0.98],
    [0.66, 1.04],
    [0.74, 0.96, 0.70, 0.74],
    [-0.18, 0.70]
  ];
  const cheekGeo = createExtrudedShape(cheekPts, 0.032, 0.016, isLeft ? 0.235 : -0.267);
  group.add(new THREE.Mesh(cheekGeo, mats.jitoolRed));

  // Matte-black rear end-cap accent on the back of the red head (like catalog photo!)
  const rearCapPts = [
    [0.72, 1.12],
    [0.86, 1.08, 0.89, 0.92],
    [0.86, 0.72, 0.74, 0.66],
    [0.68, 0.68]
  ];
  const rearCapGeo = createExtrudedShape(rearCapPts, 0.19, 0.024, isLeft ? 0.003 : -0.193);
  group.add(new THREE.Mesh(rearCapGeo, mats.bodyCharcoal));

  // Recessed Matte-Black JITOOL Nameplate centered on the Red Upper Head!
  const badgePlate = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.165, 0.022), mats.jitoolBadge);
  badgePlate.position.set(0.28, 0.87, s * 0.278);
  badgePlate.rotation.z = 0.055; // follows the sleek slight upward slope of the red head!
  if (!isLeft) badgePlate.rotation.y = Math.PI;
  group.add(badgePlate);

  // =========================================================================
  // C. SLENDER ERGONOMIC CURVED PISTOL GRIP (leaves WIDE OPEN center window!)
  // =========================================================================
  // Black rubberized grip core sweeping gracefully down from red head to battery dock
  const gripPts = [
    [0.36, 0.64],
    [0.66, 0.64],
    [0.72, 0.44, 0.66, 0.10],
    [0.60, -0.58],
    [0.34, -0.60],
    [0.42, 0.08],
    [0.44, 0.32, 0.36, 0.64]
  ];
  const gripDepth = 0.165;
  const gripGeo = createExtrudedShape(gripPts, gripDepth, 0.03, isLeft ? 0.003 : -gripDepth - 0.003);
  group.add(new THREE.Mesh(gripGeo, mats.gripRubber));

  // Signature JITOOL Red Side/Rear Inlay Panel along the Pistol Grip (exact catalog detail!)
  const gripRedPts = [
    [0.50, 0.44],
    [0.69, 0.44],
    [0.65, -0.46],
    [0.46, -0.46]
  ];
  const gripRedDepth = 0.178;
  const gripRedGeo = createExtrudedShape(gripRedPts, gripRedDepth, 0.022, isLeft ? 0.003 : -gripRedDepth - 0.003);
  group.add(new THREE.Mesh(gripRedGeo, mats.jitoolRed));

  // 5 Horizontal Recessed Black Elastomer Ribs across the Red Grip Inlay (matching page 14 photo!)
  for (let i = 0; i < 5; i++) {
    const gy = 0.28 - i * 0.14;
    const gRib = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.034, 0.024), mats.gripRubber);
    gRib.position.set(0.575 - i * 0.008, gy, s * 0.194);
    gRib.rotation.z = -0.08;
    group.add(gRib);
  }

  // Subtle front finger-swell pads on the grip front spine
  for (let i = 0; i < 4; i++) {
    const fg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.14, 12), mats.gripRubber);
    fg.rotation.x = Math.PI / 2;
    fg.position.set(0.41 - i * 0.012, 0.18 - i * 0.16, s * 0.08);
    group.add(fg);
  }

  // =========================================================================
  // D. CONTOURED BATTERY DOCK BASE (unites bottom of vertical tower & grip)
  // =========================================================================
  const dockPts = [
    [-0.78, -0.58],
    [0.72, -0.58],
    [0.84, -0.62, 0.84, -0.76],
    [-0.76, -0.76],
    [-0.82, -0.68, -0.78, -0.58]
  ];
  const dockDepth = 0.345;
  const dockGeo = createExtrudedShape(dockPts, dockDepth, 0.024, isLeft ? 0.003 : -dockDepth - 0.003);
  group.add(new THREE.Mesh(dockGeo, mats.bodyCharcoal));

  // Molded side shoulder fillet blending vertical column into wider battery dock
  const filletPts = [
    [-0.76, -0.44],
    [-0.22, -0.44],
    [-0.16, -0.60],
    [-0.78, -0.60]
  ];
  const filletGeo = createExtrudedShape(filletPts, 0.28, 0.024, isLeft ? 0.003 : -0.283);
  group.add(new THREE.Mesh(filletGeo, mats.bodyCharcoal));

  // Front lower bridge connecting column base smoothly to magazine end cap (#80)
  const magBridge = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.115), mats.bodyCharcoal);
  magBridge.position.set(-0.80, -0.84, s * 0.06);
  group.add(magBridge);

  // =========================================================================
  // E. RECESSED CHROME HEX SOCKET SCREWS (#1, #2, #3, #25)
  // =========================================================================
  const boltPositions = [
    [-0.68, 1.02, 0.252],
    [-0.32, 1.02, 0.252],
    [0.64, 1.06, 0.262],
    [-0.70, -0.58, 0.285],
    [-0.28, -0.58, 0.285],
    [0.48, -0.54, 0.195],
    [0.70, -0.67, 0.362]
  ];
  boltPositions.forEach(([bx, by, bz]) => {
    const bolt = createSocketBolt(0.022, mats.chromeSteel, mats.icBlack);
    bolt.position.set(bx, by, s * bz);
    if (!isLeft) bolt.rotation.y = Math.PI;
    group.add(bolt);
  });

  return group;
}

/**
 * Main factory constructing the complete catalog-accurate JITOOL BF30 3D model
 */
export function buildBF30Model(mats) {
  const root = new THREE.Group();
  root.name = 'JITOOL_BF30_ROOT';

  const assemblies = {};
  const animRefs = {};

  function registerAssembly(key, group, explodeVec, focusPoint = new THREE.Vector3()) {
    tagAssembly(group, key);
    root.add(group);
    assemblies[key] = {
      key,
      group,
      basePos: group.position.clone(),
      baseRot: group.rotation.clone(),
      explodeVec: new THREE.Vector3(...explodeVec),
      focusPoint: focusPoint.clone()
    };
    return group;
  }

  // =========================================================================
  // 1. BODY L (#24), BODY R (#6) & FRONT BODY COVER (#7)
  // =========================================================================
  const bodyL = buildBodyHalf(+1, mats);
  registerAssembly('bodyL', bodyL, [0, 0, 1.45], new THREE.Vector3(0, 0.2, 0.3));

  const bodyR = buildBodyHalf(-1, mats);
  registerAssembly('bodyR', bodyR, [0, 0, -1.45], new THREE.Vector3(0, 0.2, -0.3));

  const bodyCover = new THREE.Group();
  const coverTop = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.34), mats.bodyCharcoal);
  coverTop.position.set(-0.56, 1.13, 0);
  bodyCover.add(coverTop);
  const coverFront = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.32, 0.28), mats.bodySlate);
  coverFront.position.set(-0.84, 0.96, 0);
  bodyCover.add(coverFront);
  registerAssembly('bodyCover', bodyCover, [-0.45, 0.85, 0], new THREE.Vector3(-0.62, 1.06, 0));

  // =========================================================================
  // 2. UPRIGHT STAINLESS BELT HOOK (#26, #27) & L-WRENCH (#12)
  //    (Mounted VERTICALLY on the side right below the handle, matching page 14!)
  // =========================================================================
  const beltHook = new THREE.Group();
  const hookShape = new THREE.Shape();
  hookShape.moveTo(-0.11, -0.34);
  hookShape.lineTo(0.11, -0.34);
  hookShape.quadraticCurveTo(0.16, -0.34, 0.16, -0.26);
  hookShape.lineTo(0.16, 0.18);
  hookShape.quadraticCurveTo(0.16, 0.24, 0.09, 0.24);
  hookShape.lineTo(-0.09, 0.24);
  hookShape.quadraticCurveTo(-0.16, 0.24, -0.16, 0.18);
  hookShape.lineTo(-0.16, -0.26);
  hookShape.quadraticCurveTo(-0.16, -0.34, -0.11, -0.34);

  const hookSlot = new THREE.Path();
  hookSlot.moveTo(-0.065, -0.24);
  hookSlot.lineTo(0.065, -0.24);
  hookSlot.lineTo(0.065, 0.08);
  hookSlot.lineTo(-0.065, 0.08);
  hookSlot.closePath();
  hookShape.holes.push(hookSlot);

  const hookGeo = new THREE.ExtrudeGeometry(hookShape, {
    depth: 0.026,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 2
  });
  const hookBlade = new THREE.Mesh(hookGeo, mats.chromeSteel);
  hookBlade.position.set(0.36, -0.78, 0.395);
  hookBlade.rotation.z = 0.06;
  beltHook.add(hookBlade);

  const hookFoot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.075), mats.chromeSteel);
  hookFoot.position.set(0.36, -0.66, 0.368);
  beltHook.add(hookFoot);

  const hookBolt = createSocketBolt(0.032, mats.chromeSteel, mats.icBlack);
  hookBolt.position.set(0.36, -0.66, 0.428);
  beltHook.add(hookBolt);
  registerAssembly('beltHook', beltHook, [0.32, -0.18, 1.25], new THREE.Vector3(0.36, -0.82, 0.42));

  // L-Wrench 3mm (#12)
  const lWrench = new THREE.Group();
  const wrenchLong = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.52, 6), mats.gunmetalSteel);
  wrenchLong.rotation.z = Math.PI / 2;
  wrenchLong.position.set(0.08, -0.62, -0.02);
  lWrench.add(wrenchLong);
  const wrenchShort = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.16, 6), mats.gunmetalSteel);
  wrenchShort.position.set(0.34, -0.70, -0.02);
  lWrench.add(wrenchShort);
  registerAssembly('lWrench', lWrench, [0.55, 0.35, -1.05], new THREE.Vector3(0.14, -0.64, 0));

  // =========================================================================
  // 3. VERTICAL INTERNAL DRIVE INSIDE BLACK FRONT COLUMN (#36-#49)
  // =========================================================================
  const mainSpringAssy = new THREE.Group();
  const colCenterX = -0.52;

  // Vertical Main Shaft (#36)
  const mainShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 1.48, 20), mats.chromeSteel);
  mainShaft.position.set(colCenterX, 0.18, 0);
  mainSpringAssy.add(mainShaft);

  // Upper Seat (#38) & Spring Holder (#39) at bottom/top of spring column
  const upperBlock = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.28), mats.darkAlum);
  upperBlock.position.set(colCenterX, -0.48, 0);
  mainSpringAssy.add(upperBlock);

  const springHolder = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.09, 0.16, 20), mats.gunmetalSteel);
  springHolder.position.set(colCenterX, -0.36, 0);
  mainSpringAssy.add(springHolder);

  const springWasher = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.015, 12, 24), mats.urethaneOrange);
  springWasher.rotation.x = Math.PI / 2;
  springWasher.position.set(colCenterX, -0.40, 0);
  mainSpringAssy.add(springWasher);

  // Heavy Vertical Helical Main Spring (#42) — compresses along Y!
  const mainSpringPivot = new THREE.Group();
  mainSpringPivot.position.set(colCenterX, -0.40, 0);
  const springGeo = createHelicalSpring({
    radius: 0.118,
    length: 0.92,
    turns: 20,
    wireRadius: 0.019,
    axis: 'y'
  });
  const mainSpringMesh = new THREE.Mesh(springGeo, mats.springSteel);
  mainSpringMesh.position.set(0, 0.46, 0);
  mainSpringPivot.add(mainSpringMesh);
  mainSpringAssy.add(mainSpringPivot);
  animRefs.mainSpringPivot = mainSpringPivot;

  registerAssembly('mainSpringAssy', mainSpringAssy, [-0.55, 0.55, 0], new THREE.Vector3(colCenterX, 0.12, 0));

  // Piston (#43), Twin Rollers (#51) & Driver Blade (#45)
  const pistonBlade = new THREE.Group();
  const pistonSlide = new THREE.Group();

  const pistonBody = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.122, 0.22, 20), mats.darkAlum);
  pistonBody.position.set(colCenterX, 0.62, 0);
  pistonSlide.add(pistonBody);

  const pistonLug = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.18), mats.gunmetalSteel);
  pistonLug.position.set(colCenterX + 0.08, 0.66, 0);
  pistonSlide.add(pistonLug);

  [-0.10, 0.10].forEach((rz) => {
    const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.04, 18), mats.chromeSteel);
    roller.rotation.x = Math.PI / 2;
    roller.position.set(colCenterX + 0.14, 0.72, rz);
    pistonSlide.add(roller);
  });

  // Striker / Driver Blade (#45) reaching forward into top nose guide channel
  const driverBlade = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.042, 0.016), mats.chromeSteel);
  driverBlade.position.set(-0.78, 0.96, 0);
  pistonSlide.add(driverBlade);
  animRefs.driverBlade = driverBlade;

  pistonBlade.add(pistonSlide);
  animRefs.pistonSlide = pistonSlide;
  registerAssembly('pistonBlade', pistonBlade, [-0.72, 0.92, 0], new THREE.Vector3(colCenterX, 0.68, 0));

  // Bottom Block (#49) & Urethane Bumper (#46) at top stroke stop
  const bottomBlock = new THREE.Group();
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.10, 0.22), mats.urethaneOrange);
  bumper.position.set(colCenterX, 0.84, 0);
  bottomBlock.add(bumper);

  const btmHousing = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.26), mats.gunmetalSteel);
  btmHousing.position.set(colCenterX, 0.96, 0);
  bottomBlock.add(btmHousing);
  registerAssembly('bottomBlock', bottomBlock, [-0.75, 1.15, 0], new THREE.Vector3(colCenterX, 0.90, 0));

  // Vertical Piston Guide (#33)
  const pistonGuide = new THREE.Group();
  const guideBar = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.24, 0.18), mats.gunmetalSteel);
  guideBar.position.set(colCenterX - 0.17, 0.20, 0);
  pistonGuide.add(guideBar);
  registerAssembly('pistonGuide', pistonGuide, [-1.15, 0.35, 0], new THREE.Vector3(colCenterX - 0.17, 0.20, 0));

  // Dual Weight Balance System (#28-#35) flanking the vertical main spring on ±Z
  const weightBalance = new THREE.Group();
  animRefs.balanceWeights = [];
  animRefs.balanceSprings = [];

  [-0.165, 0.165].forEach((bz) => {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.32, 12), mats.chromeSteel);
    rail.position.set(colCenterX, 0.18, bz);
    weightBalance.add(rail);

    const wbBumper = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.032, 14), mats.urethaneOrange);
    wbBumper.position.set(colCenterX, -0.44, bz);
    weightBalance.add(wbBumper);

    const wbSpringPivot = new THREE.Group();
    wbSpringPivot.position.set(colCenterX, 0.80, bz);
    const wbSpringGeo = createHelicalSpring({
      radius: 0.034,
      length: 0.64,
      turns: 16,
      wireRadius: 0.0075,
      axis: 'y',
      tubularSegments: 110,
      radialSegments: 6
    });
    const wbSpring = new THREE.Mesh(wbSpringGeo, mats.springSteel);
    wbSpring.position.set(0, -0.32, 0);
    wbSpringPivot.add(wbSpring);
    weightBalance.add(wbSpringPivot);
    animRefs.balanceSprings.push(wbSpringPivot);

    const wbMass = new THREE.Group();
    const massCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.30, 16), mats.brassWeight);
    massCyl.position.set(colCenterX, -0.06, bz);
    wbMass.add(massCyl);
    weightBalance.add(wbMass);
    animRefs.balanceWeights.push(wbMass);
  });
  registerAssembly('weightBalance', weightBalance, [-0.55, 0.25, 0.65], new THREE.Vector3(colCenterX, 0.15, 0.16));

  // =========================================================================
  // 4. HORIZONTAL 18V MOTOR & PLANETARY GEARBOX (#21) + SPUR GEARS 90 (#17)
  //    (Sits cleanly inside the sleek JITOOL RED upper head!)
  // =========================================================================
  const motorAssy = new THREE.Group();
  const motorUnit = new THREE.Group();
  motorUnit.position.set(0.32, 0.87, 0);
  motorUnit.rotation.z = Math.PI / 2 + 0.05;

  const motorCan = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.48, 28), mats.anodizedAlum);
  motorCan.position.set(0, -0.14, 0);
  motorUnit.add(motorCan);

  const motorEndBell = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.15, 0.10, 24), mats.bodyCharcoal);
  motorEndBell.position.set(0, -0.42, 0);
  motorUnit.add(motorEndBell);

  const copperRing = new THREE.Mesh(new THREE.CylinderGeometry(0.148, 0.148, 0.07, 24), mats.copperCoil);
  copperRing.position.set(0, -0.35, 0);
  motorUnit.add(copperRing);

  const gearbox = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.165, 0.28, 24), mats.gunmetalSteel);
  gearbox.position.set(0, 0.24, 0);
  motorUnit.add(gearbox);

  const pinion = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.12, 12), mats.chromeSteel);
  pinion.position.set(0, 0.44, 0);
  motorUnit.add(pinion);
  animRefs.motorPinion = pinion;

  const pawl = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.055, 0.06), mats.gearSteel);
  pawl.position.set(0.15, 0.30, 0.04);
  motorUnit.add(pawl);

  motorAssy.add(motorUnit);
  registerAssembly('motorAssy', motorAssy, [0.95, 0.72, 0.35], new THREE.Vector3(0.32, 0.87, 0));

  // Twin Spur Gears 90 (#17) at junction of red head & vertical column
  const spurGears = new THREE.Group();
  const gearGeo = createSpurGear({ outerRadius: 0.165, rootRadius: 0.14, teeth: 26, thickness: 0.04 });
  const gearUpper = new THREE.Mesh(gearGeo, mats.gearSteel);
  gearUpper.position.set(-0.22, 0.78, 0.055);
  spurGears.add(gearUpper);

  const gearLower = new THREE.Mesh(gearGeo, mats.gearSteel);
  gearLower.position.set(-0.22, 0.78, -0.055);
  spurGears.add(gearLower);

  const gearAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.22, 16), mats.chromeSteel);
  gearAxle.rotation.x = Math.PI / 2;
  gearAxle.position.set(-0.22, 0.78, 0);
  spurGears.add(gearAxle);

  animRefs.gearUpper = gearUpper;
  animRefs.gearLower = gearLower;
  registerAssembly('spurGears', spurGears, [0.18, 0.72, 0.65], new THREE.Vector3(-0.22, 0.78, 0));

  const gearAssy = new THREE.Group();
  const gearPlate = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.40, 0.024), mats.darkAlum);
  gearPlate.position.set(-0.22, 0.78, -0.13);
  gearAssy.add(gearPlate);

  const gearSupport = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.36, 0.04), mats.gunmetalSteel);
  gearSupport.position.set(-0.22, 0.78, 0.13);
  gearAssy.add(gearSupport);
  registerAssembly('gearAssy', gearAssy, [0.15, 0.65, -0.65], new THREE.Vector3(-0.22, 0.78, 0));

  // =========================================================================
  // 5. TRIGGER (#9-#11, #89), PCB (#13-#14), LED PANEL (#15, #85-#88) & WORK LED (#90)
  // =========================================================================
  const triggerAssy = new THREE.Group();
  const triggerPivot = new THREE.Group();
  triggerPivot.position.set(0.38, 0.58, 0);

  const trigPts = [
    [0.02, 0.02],
    [-0.18, 0.01],
    [-0.22, -0.07, -0.17, -0.22],
    [-0.08, -0.25],
    [0.05, -0.16],
    [0.02, 0.02]
  ];
  const trigMesh = new THREE.Mesh(createExtrudedShape(trigPts, 0.11, 0.012, -0.055), mats.triggerBlack);
  triggerPivot.add(trigMesh);
  triggerAssy.add(triggerPivot);
  animRefs.triggerPivot = triggerPivot;

  const trigSpring = new THREE.Mesh(
    createHelicalSpring({ radius: 0.02, length: 0.12, turns: 8, wireRadius: 0.0045, axis: 'x', tubularSegments: 60, radialSegments: 5 }),
    mats.springSteel
  );
  trigSpring.position.set(0.42, 0.48, 0);
  triggerAssy.add(trigSpring);

  const trigSwitch = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.07, 0.065), mats.icBlack);
  trigSwitch.position.set(0.49, 0.49, 0);
  triggerAssy.add(trigSwitch);
  registerAssembly('triggerAssy', triggerAssy, [0.42, 0.12, 0.55], new THREE.Vector3(0.28, 0.46, 0));

  // Lock Lever (#9)
  const lockLever = new THREE.Group();
  const lockBar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.36, 16), mats.jitoolRed);
  lockBar.rotation.x = Math.PI / 2;
  lockBar.position.set(0.38, 0.61, 0);
  lockLever.add(lockBar);
  registerAssembly('lockLever', lockLever, [0.48, 0.25, 0.85], new THREE.Vector3(0.38, 0.61, 0));

  // PCB Control Board (#14) inside battery dock base
  const pcbAssy = new THREE.Group();
  const pcbBoard = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.026, 0.44), mats.pcbBoard);
  pcbBoard.position.set(0.08, -0.66, 0);
  pcbAssy.add(pcbBoard);

  const mcu = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.028, 0.12), mats.icBlack);
  mcu.position.set(0.06, -0.635, 0);
  pcbAssy.add(mcu);

  [[-0.14, 0.13], [-0.14, -0.13], [0.16, 0.11]].forEach(([cx, cz]) => {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.065, 14), mats.chromeSteel);
    cap.position.set(0.08 + cx, -0.615, cz);
    pcbAssy.add(cap);
  });
  registerAssembly('pcbAssy', pcbAssy, [0.85, -0.18, 0], new THREE.Vector3(0.08, -0.66, 0));

  // Rear LED Control Panel (#15, #85-#88)
  const ledPanel = new THREE.Group();
  const panelBezel = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.11, 0.26), mats.bodyCharcoal);
  panelBezel.position.set(0.81, -0.66, 0);
  panelBezel.rotation.z = -0.25;
  ledPanel.add(panelBezel);

  const ledButton = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.028, 16), mats.jitoolRed);
  ledButton.rotation.z = Math.PI / 2 - 0.25;
  ledButton.position.set(0.855, -0.65, -0.055);
  ledPanel.add(ledButton);

  const ledPipe = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.032, 0.08), mats.statusLedGlow);
  ledPipe.position.set(0.855, -0.65, 0.055);
  ledPipe.rotation.z = -0.25;
  ledPanel.add(ledPipe);
  registerAssembly('ledPanel', ledPanel, [1.22, -0.22, 0], new THREE.Vector3(0.82, -0.66, 0));

  // Front Work LED (#90)
  const workLed = new THREE.Group();
  const ledHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.07, 16), mats.gunmetalSteel);
  ledHousing.rotation.z = Math.PI / 2;
  ledHousing.position.set(-0.84, 0.78, 0);
  workLed.add(ledHousing);

  const ledLens = new THREE.Mesh(new THREE.SphereGeometry(0.028, 14, 12), mats.workLedGlow);
  ledLens.position.set(-0.88, 0.78, 0);
  workLed.add(ledLens);

  const workLight = new THREE.PointLight(0xfff4d6, 0, 2.8, 2);
  workLight.position.set(-1.18, 0.88, 0);
  workLed.add(workLight);
  animRefs.workLight = workLight;
  animRefs.workLedMat = mats.workLedGlow;
  registerAssembly('workLed', workLed, [-0.65, 0.15, 0.42], new THREE.Vector3(-0.85, 0.78, 0));

  // =========================================================================
  // 6. FRONT TOP NOSE GUIDE (#61, #64, #66) & SAFETY CONTACT ARM (#63, #58)
  // =========================================================================
  const noseGuide = new THREE.Group();
  const topCap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.21), mats.bodyCharcoal);
  topCap.position.set(-0.96, 1.06, 0);
  noseGuide.add(topCap);

  const driverGuide = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.15), mats.gunmetalSteel);
  driverGuide.position.set(-1.04, 0.98, 0);
  noseGuide.add(driverGuide);

  const muzzleTip = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.12, 0.085), mats.gunmetalSteel);
  muzzleTip.position.set(-1.12, 0.98, 0);
  noseGuide.add(muzzleTip);

  [-0.076, 0.076].forEach((nz) => {
    const nb = createSocketBolt(0.018, mats.chromeSteel, mats.icBlack);
    nb.position.set(-1.02, 1.02, nz);
    if (nz < 0) nb.rotation.y = Math.PI;
    noseGuide.add(nb);
  });
  registerAssembly('noseGuide', noseGuide, [-1.35, 0.55, 0], new THREE.Vector3(-1.05, 1.0, 0));

  // Safety Contact Arm (#63) — depresses inward (+X) when firing!
  const contactArm = new THREE.Group();
  const contactSlide = new THREE.Group();
  const contactPad = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.095, 0.095), mats.gripRubber);
  contactPad.position.set(-1.175, 0.95, 0);
  contactSlide.add(contactPad);

  const contactBar = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.036, 0.032), mats.chromeSteel);
  contactBar.position.set(-1.05, 0.91, 0.06);
  contactSlide.add(contactBar);
  contactArm.add(contactSlide);
  animRefs.contactSlide = contactSlide;
  registerAssembly('contactArm', contactArm, [-1.62, 0.42, 0.22], new THREE.Vector3(-1.15, 0.95, 0));

  const safetyLever = new THREE.Group();
  const sLeverMesh = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.07, 0.055), mats.gunmetalSteel);
  sLeverMesh.position.set(-0.88, 0.84, 0.06);
  safetyLever.add(sLeverMesh);
  registerAssembly('safetyLever', safetyLever, [-1.05, 0.25, 0.48], new THREE.Vector3(-0.88, 0.84, 0.06));

  // =========================================================================
  // 7. FLUSH VERTICAL BRUSHED-SILVER FRONT MAGAZINE (#56, #69-#84)
  //    (Exact sleek twin-silver-rail + slim black BF30 center strip + twin-bolt bottom block!)
  // =========================================================================
  const magA = new THREE.Group();
  // Rear brushed-silver rail flush against black vertical column
  const magARail = new THREE.Mesh(new THREE.BoxGeometry(0.17, 1.94, 0.175), mats.anodizedAlum);
  magARail.position.set(-0.91, 0.03, 0);
  magA.add(magARail);

  // Steel inner wear plate (#70)
  const steelPlate = new THREE.Mesh(new THREE.BoxGeometry(0.022, 1.88, 0.145), mats.chromeSteel);
  steelPlate.position.set(-0.815, 0.03, 0);
  magA.add(steelPlate);

  // Loaded 18GA 30mm Brad Nail Strip inside channel
  const nailStripGroup = new THREE.Group();
  for (let i = 0; i < 42; i++) {
    const nail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.015, 0.012), mats.nailBrass);
    nail.position.set(-0.96, 0.86 - i * 0.024, 0);
    nailStripGroup.add(nail);
  }
  magA.add(nailStripGroup);
  registerAssembly('magA', magA, [-0.92, -0.12, 0], new THREE.Vector3(-0.91, 0.03, 0));

  // Slim Vertical Black BF30 Label Cover Strip (#56) flanked by gleaming silver aluminum!
  const magCover = new THREE.Group();
  const coverSideL = new THREE.Mesh(new THREE.BoxGeometry(0.095, 1.72, 0.016), mats.magDecal);
  coverSideL.position.set(-0.955, 0.03, 0.092);
  magCover.add(coverSideL);

  const coverSideR = new THREE.Mesh(new THREE.BoxGeometry(0.095, 1.72, 0.016), mats.magDecal);
  coverSideR.position.set(-0.955, 0.03, -0.092);
  coverSideR.rotation.y = Math.PI;
  magCover.add(coverSideR);
  registerAssembly('magCover', magCover, [-1.18, -0.08, 0.55], new THREE.Vector3(-0.955, 0.03, 0.10));

  // Magazine B (#78) — front brushed silver sliding rail + Pusher (#76) & Spring (#79)
  const magB = new THREE.Group();
  const magBSlide = new THREE.Group();

  const magBRail = new THREE.Mesh(new THREE.BoxGeometry(0.095, 1.90, 0.165), mats.anodizedAlum);
  magBRail.position.set(-1.045, 0.02, 0);
  magBSlide.add(magBRail);

  const magBFrontGroove = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.88, 0.065), mats.darkAlum);
  magBFrontGroove.position.set(-1.095, 0.02, 0);
  magBSlide.add(magBFrontGroove);

  const pusher = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.09), mats.gunmetalSteel);
  pusher.position.set(-0.99, -0.22, 0);
  magBSlide.add(pusher);

  const pusherSpring = new THREE.Mesh(
    createHelicalSpring({ radius: 0.022, length: 0.56, turns: 16, wireRadius: 0.0055, axis: 'y', tubularSegments: 100, radialSegments: 5 }),
    mats.springSteel
  );
  pusherSpring.position.set(-1.01, -0.54, 0);
  magBSlide.add(pusherSpring);

  magB.add(magBSlide);
  animRefs.magBSlide = magBSlide;
  registerAssembly('magB', magB, [-1.42, -0.35, 0], new THREE.Vector3(-1.04, 0.02, 0));

  // Bottom Magazine End Cap (#80) with TWIN PROMINENT CHROME BOLTS (#2, #4) — exact catalog detail!
  const magEndCap = new THREE.Group();
  const endCapPts = [
    [-1.10, -0.90],
    [-0.76, -0.90],
    [-0.76, -1.13],
    [-1.08, -1.13],
    [-1.12, -1.08, -1.10, -0.90]
  ];
  const endCapGeo = createExtrudedShape(endCapPts, 0.21, 0.016, -0.105);
  magEndCap.add(new THREE.Mesh(endCapGeo, mats.bodyCharcoal));

  // Twin bright chrome hex socket bolts & bushings visible on bottom-left of catalog photo!
  [-0.122, 0.122].forEach((ez) => {
    [-1.01, -0.87].forEach((ex) => {
      const eb = createSocketBolt(0.028, mats.chromeSteel, mats.icBlack);
      eb.position.set(ex, -1.02, ez);
      if (ez < 0) eb.rotation.y = Math.PI;
      magEndCap.add(eb);
    });
  });
  registerAssembly('magEndCap', magEndCap, [-1.05, -0.88, 0], new THREE.Vector3(-0.94, -1.02, 0));

  // Click Lever (#81-#84)
  const clickLever = new THREE.Group();
  const clickPivot = new THREE.Group();
  clickPivot.position.set(-1.06, -0.98, 0);
  const leverMesh = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.13, 0.11), mats.bodySlate);
  leverMesh.position.set(-0.04, -0.02, 0);
  leverMesh.rotation.z = 0.22;
  clickPivot.add(leverMesh);
  clickLever.add(clickPivot);
  animRefs.clickPivot = clickPivot;
  registerAssembly('clickLever', clickLever, [-1.42, -0.98, 0], new THREE.Vector3(-1.10, -1.0, 0));

  // =========================================================================
  // 8. CONTOURED 18V 2.0Ah LI-ION SLIDE BATTERY PACK (matching page 14 photo!)
  // =========================================================================
  const batteryPack = new THREE.Group();
  const batterySlide = new THREE.Group();

  // Contoured beveled black Li-ion pack (rounded rear heel, angled front chin)
  const batPts = [
    [-0.44, -0.76],
    [0.86, -0.76],
    [0.98, -0.82, 0.96, -1.04],
    [0.90, -1.145],
    [-0.34, -1.145],
    [-0.50, -1.06, -0.48, -0.84],
    [-0.44, -0.76]
  ];
  const batGeo = createExtrudedShape(batPts, 0.70, 0.028, -0.35);
  batterySlide.add(new THREE.Mesh(batGeo, mats.bodyCharcoal));

  // Sculpted upper-side charcoal trim ridge on battery
  const batTopTrim = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.08, 0.74), mats.bodySlate);
  batTopTrim.position.set(0.24, -0.81, 0);
  batterySlide.add(batTopTrim);

  // Top Interlocking Slide Rails & Brass Terminals
  [-0.21, 0.21].forEach((rz) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.05, 0.07), mats.gunmetalSteel);
    rail.position.set(0.20, -0.74, rz);
    batterySlide.add(rail);
  });
  for (let t = 0; t < 4; t++) {
    const pin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.036, 0.016), mats.brassWeight);
    pin.position.set(0.24, -0.73, -0.09 + t * 0.06);
    batterySlide.add(pin);
  }

  // Front Red Release Latch Button
  const releaseBtn = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.13, 0.24), mats.jitoolRed);
  releaseBtn.position.set(-0.48, -0.88, 0);
  batterySlide.add(releaseBtn);

  // Subtle gray front-rear sculpted charge/vent accent on rear corner (like page 14!)
  const rearBadgeAccent = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.24), mats.anodizedAlum);
  rearBadgeAccent.position.set(0.96, -0.94, 0);
  rearBadgeAccent.rotation.z = -0.15;
  batterySlide.add(rearBadgeAccent);

  // Rubber Anti-Slip Base Pads
  [-0.20, 0.20].forEach((pz) => {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.025, 0.16), mats.gripRubber);
    pad.position.set(0.26, -1.158, pz);
    batterySlide.add(pad);
  });

  // Side 18V Li-ion Decals (both sides)
  const batDecalL = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.20, 0.012), mats.batteryDecal);
  batDecalL.position.set(0.32, -0.98, 0.376);
  batterySlide.add(batDecalL);

  const batDecalR = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.20, 0.012), mats.batteryDecal);
  batDecalR.position.set(0.32, -0.98, -0.376);
  batDecalR.rotation.y = Math.PI;
  batterySlide.add(batDecalR);

  batteryPack.add(batterySlide);
  animRefs.batterySlide = batterySlide;
  registerAssembly('batteryPack', batteryPack, [0.42, -1.02, 0], new THREE.Vector3(0.24, -0.95, 0));

  // =========================================================================
  // 9. DYNAMIC FIRED 18GA BRAD NAIL
  // =========================================================================
  const firedNail = new THREE.Group();
  const nailShank = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.014, 0.012), mats.nailBrass);
  const nailHead = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.025, 0.015), mats.nailBrass);
  nailHead.position.set(0.15, 0.004, 0);
  firedNail.add(nailShank);
  firedNail.add(nailHead);
  firedNail.position.set(-1.08, 0.98, 0);
  firedNail.visible = false;
  root.add(firedNail);
  animRefs.firedNail = firedNail;

  return {
    root,
    assemblies,
    animRefs
  };
}
