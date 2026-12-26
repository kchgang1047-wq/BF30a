import * as THREE from 'three';

export class BF30Animator {
  constructor(assemblies, animRefs) {
    this.assemblies = assemblies;
    this.animRefs = animRefs;

    this.targetExplode = 0;
    this.currentExplode = 0;

    this.magazineOpen = false;
    this.currentMagOpen = 0;

    this.batteryDetached = false;
    this.currentBatDetach = 0;

    this.workLedManual = false;
    this.workLedTimer = 0;

    this.isFiring = false;
    this.fireTime = 0;
    this.fireDuration = 1.05;
    this.nailsRemaining = 100;
    this.onShotComplete = null;
    this.onNailCountChange = null;
  }

  setExplode(value) {
    this.targetExplode = THREE.MathUtils.clamp(value, 0, 1);
  }

  toggleMagazine() {
    this.magazineOpen = !this.magazineOpen;
    if (this.magazineOpen && this.nailsRemaining < 100) {
      this.nailsRemaining = 100;
      if (this.onNailCountChange) this.onNailCountChange(this.nailsRemaining);
    }
    return this.magazineOpen;
  }

  toggleBattery() {
    this.batteryDetached = !this.batteryDetached;
    return this.batteryDetached;
  }

  toggleWorkLed() {
    this.workLedManual = !this.workLedManual;
    return this.workLedManual;
  }

  triggerFire() {
    if (this.isFiring) return false;
    if (this.batteryDetached) return false;
    if (this.nailsRemaining <= 0) return false;

    this.isFiring = true;
    this.fireTime = 0;
    this.workLedTimer = 2.4;
    this.nailsRemaining = Math.max(0, this.nailsRemaining - 1);
    if (this.onNailCountChange) this.onNailCountChange(this.nailsRemaining);
    return true;
  }

  update(dt) {
    const smooth = 1 - Math.exp(-9 * dt);

    // 1. Exploded view smooth interpolation
    this.currentExplode = THREE.MathUtils.lerp(this.currentExplode, this.targetExplode, smooth);
    const e = this.currentExplode;
    for (const key of Object.keys(this.assemblies)) {
      const a = this.assemblies[key];
      a.group.position.set(
        a.basePos.x + a.explodeVec.x * e,
        a.basePos.y + a.explodeVec.y * e,
        a.basePos.z + a.explodeVec.z * e
      );
    }

    // 2. Magazine B open/close slide & click lever
    const targetMag = this.magazineOpen ? 1 : 0;
    this.currentMagOpen = THREE.MathUtils.lerp(this.currentMagOpen, targetMag, smooth);
    if (this.animRefs.magBSlide) {
      this.animRefs.magBSlide.position.y = -0.82 * this.currentMagOpen;
      this.animRefs.magBSlide.position.x = -0.04 * this.currentMagOpen;
    }
    if (this.animRefs.clickPivot) {
      this.animRefs.clickPivot.rotation.z = 0.45 * this.currentMagOpen;
    }

    // 3. Battery Pack slide detach/attach
    const targetBat = this.batteryDetached ? 1 : 0;
    this.currentBatDetach = THREE.MathUtils.lerp(this.currentBatDetach, targetBat, smooth);
    if (this.animRefs.batterySlide) {
      this.animRefs.batterySlide.position.x = 0.72 * this.currentBatDetach;
      this.animRefs.batterySlide.position.y = -0.18 * this.currentBatDetach;
    }

    // 4. Work LED illumination
    if (this.workLedTimer > 0) {
      this.workLedTimer = Math.max(0, this.workLedTimer - dt);
    }
    const ledActive = !this.batteryDetached && (this.workLedManual || this.workLedTimer > 0);
    const targetIntensity = ledActive ? 2.6 : 0;
    if (this.animRefs.workLight) {
      this.animRefs.workLight.intensity = THREE.MathUtils.lerp(this.animRefs.workLight.intensity, targetIntensity, smooth);
    }
    if (this.animRefs.workLedMat) {
      const targetEmissive = ledActive ? 2.8 : 0.15;
      this.animRefs.workLedMat.emissiveIntensity = THREE.MathUtils.lerp(
        this.animRefs.workLedMat.emissiveIntensity,
        targetEmissive,
        smooth
      );
    }

    // 5. Vertical Main Spring-Drive + Dual Counterbalance Firing Cycle
    if (this.isFiring) {
      this.fireTime += dt;
      const t = this.fireTime;

      let contactDepress = 0;
      let triggerPull = 0;
      let pistonOffsetY = 0; // -Y = compressing downward, +Y = striking upward
      let bladeOffsetX = 0;  // -X = snapping forward out muzzle
      let springScaleY = 1.0;
      let balanceOffsetY = 0; // opposite phase to piston to cancel recoil!
      let gearSpin = 0;

      if (t < 0.16) {
        const p = t / 0.16;
        contactDepress = p;
        triggerPull = Math.max(0, (p - 0.3) / 0.7);
      } else if (t < 0.46) {
        // Motor & Spur Gears wind vertical piston downward, compressing main spring
        const p = (t - 0.16) / 0.30;
        const ease = 1 - Math.pow(1 - p, 2);
        contactDepress = 1;
        triggerPull = 1;
        pistonOffsetY = -0.34 * ease;
        springScaleY = 1.0 - 0.40 * ease;
        balanceOffsetY = 0.22 * ease;
        gearSpin = dt * 16;
      } else if (t < 0.56) {
        // SNAP RELEASE! Main spring fires piston & driver blade, counterweights cancel recoil!
        const p = (t - 0.46) / 0.10;
        contactDepress = 1;
        triggerPull = 1;
        pistonOffsetY = -0.34 + 0.52 * p;
        bladeOffsetX = -0.22 * p;
        springScaleY = 0.60 + 0.48 * p;
        balanceOffsetY = 0.22 - 0.42 * p;
        if (this.animRefs.firedNail) {
          this.animRefs.firedNail.visible = true;
          this.animRefs.firedNail.position.x = -1.08 - p * 1.45;
        }
      } else if (t < 0.85) {
        const p = (t - 0.56) / 0.29;
        const damp = Math.exp(-5 * p) * Math.cos(p * Math.PI * 2);
        contactDepress = Math.max(0, 1 - p * 1.6);
        triggerPull = Math.max(0, 1 - p * 1.8);
        pistonOffsetY = 0.18 * (1 - p) - 0.03 * damp;
        bladeOffsetX = -0.22 * (1 - p);
        springScaleY = 1.0 + 0.08 * (1 - p) - 0.03 * damp;
        balanceOffsetY = -0.20 * (1 - p) + 0.03 * damp;
        if (this.animRefs.firedNail) {
          this.animRefs.firedNail.position.x -= dt * 6.5;
          if (p > 0.65) this.animRefs.firedNail.visible = false;
        }
      } else if (t >= this.fireDuration) {
        this.isFiring = false;
        if (this.animRefs.firedNail) {
          this.animRefs.firedNail.visible = false;
          this.animRefs.firedNail.position.x = -1.08;
        }
        if (this.onShotComplete) this.onShotComplete();
      }

      if (this.animRefs.contactSlide) {
        this.animRefs.contactSlide.position.x = 0.075 * contactDepress;
      }
      if (this.animRefs.triggerPivot) {
        this.animRefs.triggerPivot.rotation.z = -0.28 * triggerPull;
      }
      if (this.animRefs.pistonSlide) {
        this.animRefs.pistonSlide.position.y = pistonOffsetY;
      }
      if (this.animRefs.driverBlade) {
        this.animRefs.driverBlade.position.x = -0.78 + bladeOffsetX;
      }
      if (this.animRefs.mainSpringPivot) {
        this.animRefs.mainSpringPivot.scale.y = springScaleY;
      }
      if (this.animRefs.balanceWeights) {
        this.animRefs.balanceWeights.forEach((wb) => {
          wb.position.y = balanceOffsetY;
        });
      }
      if (this.animRefs.balanceSprings) {
        this.animRefs.balanceSprings.forEach((bs) => {
          bs.scale.y = 1.0 - balanceOffsetY * 0.8;
        });
      }
      if (gearSpin !== 0) {
        if (this.animRefs.gearUpper) this.animRefs.gearUpper.rotation.z -= gearSpin;
        if (this.animRefs.gearLower) this.animRefs.gearLower.rotation.z += gearSpin;
        if (this.animRefs.motorPinion) this.animRefs.motorPinion.rotation.y += gearSpin * 3.5;
      }
    } else {
      if (this.animRefs.contactSlide) {
        this.animRefs.contactSlide.position.x = THREE.MathUtils.lerp(this.animRefs.contactSlide.position.x, 0, smooth);
      }
      if (this.animRefs.triggerPivot) {
        this.animRefs.triggerPivot.rotation.z = THREE.MathUtils.lerp(this.animRefs.triggerPivot.rotation.z, 0, smooth);
      }
      if (this.animRefs.pistonSlide) {
        this.animRefs.pistonSlide.position.y = THREE.MathUtils.lerp(this.animRefs.pistonSlide.position.y, 0, smooth);
      }
      if (this.animRefs.driverBlade) {
        this.animRefs.driverBlade.position.x = THREE.MathUtils.lerp(this.animRefs.driverBlade.position.x, -0.78, smooth);
      }
      if (this.animRefs.mainSpringPivot) {
        this.animRefs.mainSpringPivot.scale.y = THREE.MathUtils.lerp(this.animRefs.mainSpringPivot.scale.y, 1, smooth);
      }
      if (this.animRefs.balanceWeights) {
        this.animRefs.balanceWeights.forEach((wb) => {
          wb.position.y = THREE.MathUtils.lerp(wb.position.y, 0, smooth);
        });
      }
      if (this.animRefs.balanceSprings) {
        this.animRefs.balanceSprings.forEach((bs) => {
          bs.scale.y = THREE.MathUtils.lerp(bs.scale.y, 1, smooth);
        });
      }
    }
  }
}
