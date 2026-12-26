import * as THREE from 'three';

function createCanvasTexture(width, height, drawFn, anisotropy = 8) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createBumpTexture(width, height, drawFn) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

export function createMaterials() {
  const plasticGrain = createBumpTexture(256, 256, (ctx, w, h) => {
    const img = ctx.createImageData(w, h);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 122 + Math.floor(Math.random() * 20);
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  });
  plasticGrain.repeat.set(6, 6);

  const gripRibBump = createBumpTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#5a5a5a';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 14) {
      ctx.fillStyle = '#dedede';
      ctx.fillRect(0, y, w, 6);
      ctx.fillStyle = '#1f1f1f';
      ctx.fillRect(0, y + 6, w, 3);
    }
  });
  gripRibBump.repeat.set(3, 6);

  const brushedAlumBump = createBumpTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x++) {
      const shade = 108 + Math.floor(Math.random() * 40);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(x, 0, 1, h);
    }
  });
  brushedAlumBump.repeat.set(2, 5);

  // Catalog-accurate sleek JITOOL badge (white italic industrial lettering on matte black inset)
  const jitoolBadgeTex = createCanvasTexture(512, 150, (ctx, w, h) => {
    ctx.fillStyle = '#121418';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#2d323b';
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, w - 10, h - 10);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 92px "Arial Black", "Impact", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.save();
    ctx.translate(w / 2, h / 2 + 4);
    ctx.transform(1, 0, -0.15, 1, 0, 0);
    ctx.fillText('JITOOL', 0, 0);
    ctx.restore();
  });

  // Catalog-accurate slim vertical black BF30 label strip on the silver magazine
  const magDecalTex = createCanvasTexture(180, 1024, (ctx, w, h) => {
    ctx.fillStyle = '#16181d';
    ctx.fillRect(0, 0, w, h);

    // Thin red accent line along edge
    ctx.fillStyle = '#cc1d24';
    ctx.fillRect(14, 70, 10, 884);

    ctx.save();
    ctx.translate(w / 2 + 6, h / 2);
    ctx.rotate(-Math.PI / 2);

    // Bold BF30 model badge
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 56px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('BF30', 220, -4);

    // Red spec pill
    ctx.fillStyle = '#cc1d24';
    ctx.fillRect(-350, -34, 240, 44);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 24px Arial, sans-serif';
    ctx.fillText('18GA BRAD NAILER', -230, -11);

    // Clean non-overlapping subline
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '700 21px Arial, sans-serif';
    ctx.fillText('10 - 30mm  ·  100 NAILS', -25, -11);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 18px Arial, sans-serif';
    ctx.fillText('JITOOL', 355, -11);
    ctx.restore();
  });

  // Catalog-accurate subtle 18V Li-ion side badge on lower rear of black battery pack
  const batteryDecalTex = createCanvasTexture(512, 190, (ctx, w, h) => {
    ctx.fillStyle = '#191c22';
    ctx.fillRect(0, 0, w, h);

    // Subtle metallic trim line
    ctx.fillStyle = '#333945';
    ctx.fillRect(0, 0, w, 10);

    // Small crimson 18V accent on lower-right corner (matching catalog photo!)
    ctx.fillStyle = '#cc1d24';
    ctx.beginPath();
    ctx.moveTo(280, 32);
    ctx.lineTo(486, 32);
    ctx.lineTo(486, 158);
    ctx.lineTo(256, 158);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 58px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('18V', 376, 84);

    ctx.fillStyle = '#fde2e4';
    ctx.font = '700 24px Arial, sans-serif';
    ctx.fillText('Li-ion', 376, 132);

    ctx.fillStyle = '#d1d5db';
    ctx.font = '800 44px Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('2.0Ah', 28, 84);

    ctx.fillStyle = '#8b95a5';
    ctx.font = '700 22px Arial, sans-serif';
    ctx.fillText('JITOOL', 30, 132);
  });

  // FR-4 PCB texture
  const pcbTex = createCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#0f5e3b';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#1f8a58';
    ctx.lineWidth = 4;
    for (let i = 0; i < 28; i++) {
      const x1 = 30 + (i * 17) % (w - 60);
      const y1 = 25 + (i * 41) % (h - 50);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x1 + 50, y1);
      ctx.lineTo(x1 + 85, y1 + 35);
      ctx.stroke();
    }
    ctx.fillStyle = '#eab308';
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 6; c++) {
        ctx.beginPath();
        ctx.arc(54 + c * 78, 48 + r * 58, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, w - 40, h - 40);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px monospace';
    ctx.fillText('635-O-001 REV.B', 36, 476);
  });

  return {
    jitoolRed: new THREE.MeshStandardMaterial({
      color: 0xc41c23,
      roughness: 0.36,
      metalness: 0.08,
      bumpMap: plasticGrain,
      bumpScale: 0.0022
    }),
    jitoolRedDark: new THREE.MeshStandardMaterial({
      color: 0x99161c,
      roughness: 0.44,
      metalness: 0.1
    }),
    bodyCharcoal: new THREE.MeshStandardMaterial({
      color: 0x20242a,
      roughness: 0.54,
      metalness: 0.08,
      bumpMap: plasticGrain,
      bumpScale: 0.0035
    }),
    bodySlate: new THREE.MeshStandardMaterial({
      color: 0x2c313a,
      roughness: 0.48,
      metalness: 0.12,
      bumpMap: plasticGrain,
      bumpScale: 0.0025
    }),
    gripRubber: new THREE.MeshStandardMaterial({
      color: 0x17191e,
      roughness: 0.86,
      metalness: 0.02,
      bumpMap: gripRibBump,
      bumpScale: 0.011
    }),
    triggerBlack: new THREE.MeshStandardMaterial({
      color: 0x14161b,
      roughness: 0.42,
      metalness: 0.12
    }),
    anodizedAlum: new THREE.MeshStandardMaterial({
      color: 0xd0d7e0,
      roughness: 0.28,
      metalness: 0.84,
      bumpMap: brushedAlumBump,
      bumpScale: 0.0028
    }),
    darkAlum: new THREE.MeshStandardMaterial({
      color: 0x565e6b,
      roughness: 0.35,
      metalness: 0.78
    }),
    gunmetalSteel: new THREE.MeshStandardMaterial({
      color: 0x303640,
      roughness: 0.32,
      metalness: 0.88
    }),
    chromeSteel: new THREE.MeshStandardMaterial({
      color: 0xe6ecf2,
      roughness: 0.16,
      metalness: 0.95
    }),
    springSteel: new THREE.MeshStandardMaterial({
      color: 0x8d97a5,
      roughness: 0.28,
      metalness: 0.9
    }),
    gearSteel: new THREE.MeshStandardMaterial({
      color: 0x737d8c,
      roughness: 0.3,
      metalness: 0.86
    }),
    brassWeight: new THREE.MeshStandardMaterial({
      color: 0xc99c4a,
      roughness: 0.32,
      metalness: 0.85
    }),
    copperCoil: new THREE.MeshStandardMaterial({
      color: 0xb85c2e,
      roughness: 0.35,
      metalness: 0.84
    }),
    urethaneOrange: new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.48,
      metalness: 0.05
    }),
    nailBrass: new THREE.MeshStandardMaterial({
      color: 0xd8c39e,
      roughness: 0.28,
      metalness: 0.88
    }),
    pcbBoard: new THREE.MeshStandardMaterial({
      map: pcbTex,
      roughness: 0.45,
      metalness: 0.25
    }),
    icBlack: new THREE.MeshStandardMaterial({
      color: 0x101216,
      roughness: 0.4,
      metalness: 0.15
    }),
    jitoolBadge: new THREE.MeshStandardMaterial({
      map: jitoolBadgeTex,
      roughness: 0.28,
      metalness: 0.14
    }),
    magDecal: new THREE.MeshStandardMaterial({
      map: magDecalTex,
      roughness: 0.4,
      metalness: 0.1
    }),
    batteryDecal: new THREE.MeshStandardMaterial({
      map: batteryDecalTex,
      roughness: 0.42,
      metalness: 0.1
    }),
    workLedGlow: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfff3d1,
      emissiveIntensity: 0.25,
      roughness: 0.1,
      metalness: 0.1
    }),
    statusLedGlow: new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x10b981,
      emissiveIntensity: 1.8,
      roughness: 0.15
    })
  };
}
