/**
 * ═══════════════════════════════════════════════════════════════════
 *  VirtualVigyan — Anatomical First-Person VR Glove Hands Manager
 * ═══════════════════════════════════════════════════════════════════
 *  - Sculpted blue nitrile examination gloves with realistic material sheen
 *  - Ergonomically placed resting stance in lower periphery (does NOT block apparatus)
 *  - Articulated finger joints supporting dynamic grip & release kinetics
 *  - Coordinated lab actions: pick up bottle, pour liquid, suspend tube,
 *    insert rubber cork, carry flask to scale, two-handed swirl & invert
 * ═══════════════════════════════════════════════════════════════════
 */

import * as THREE from 'three';

interface FingerJoints {
  base: THREE.Group;
  mid: THREE.Group;
  len: number;
}

export class VRGloveHands {
  public group: THREE.Group = new THREE.Group();
  public leftHand: THREE.Group = new THREE.Group();
  public rightHand: THREE.Group = new THREE.Group();

  private gloveMaterial: THREE.MeshStandardMaterial;
  private cuffMaterial: THREE.MeshStandardMaterial;
  private labCoatMaterial: THREE.MeshStandardMaterial;

  private leftFingers: FingerJoints[] = [];
  private rightFingers: FingerJoints[] = [];
  private leftThumb!: FingerJoints;
  private rightThumb!: FingerJoints;

  // Resting stance in camera space (comfortably placed at lower screen corners, angled toward bench)
  public leftRestPos = new THREE.Vector3(-0.21, -0.23, -0.36);
  public leftRestRot = new THREE.Euler(-0.35, 0.42, -0.20);

  public rightRestPos = new THREE.Vector3(0.21, -0.23, -0.36);
  public rightRestRot = new THREE.Euler(-0.35, -0.42, 0.20);

  private idleTime: number = 0;
  public isInteracting: boolean = false;

  constructor() {
    // Soft blue nitrile examination glove with a natural rubber sheen
    this.gloveMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x3b7fb8,
      roughness: 0.48,
      metalness: 0.0,
      clearcoat: 0.14,
      clearcoatRoughness: 0.45,
      envMapIntensity: 0.8,
    });

    this.cuffMaterial = new THREE.MeshStandardMaterial({
      color: 0x2c6294,
      roughness: 0.55,
      metalness: 0.0,
      envMapIntensity: 0.5,
    });

    // White cotton lab coat sleeve
    this.labCoatMaterial = new THREE.MeshStandardMaterial({
      color: 0xf1efe9,
      roughness: 0.88,
      metalness: 0.0,
      envMapIntensity: 0.3,
    });

    // Scale entire hands group to natural anatomical perspective (~0.72)
    this.group.scale.set(0.72, 0.72, 0.72);

    this.buildHand(this.leftHand, true);
    this.buildHand(this.rightHand, false);

    this.resetToRest();

    this.group.add(this.leftHand);
    this.group.add(this.rightHand);
  }

  public resetToRest() {
    this.leftHand.position.copy(this.leftRestPos);
    this.leftHand.rotation.copy(this.leftRestRot);
    this.rightHand.position.copy(this.rightRestPos);
    this.rightHand.rotation.copy(this.rightRestRot);

    this.setFingerCurl(true, 0.35);
    this.setFingerCurl(false, 0.35);
  }

  private buildHand(handGroup: THREE.Group, isLeft: boolean) {
    const sign = isLeft ? -1 : 1;
    const fingersArray: FingerJoints[] = [];

    // 1. White Lab Coat Sleeve (angled back through camera bottom)
    const sleeveGeo = new THREE.CylinderGeometry(0.052, 0.062, 0.26, 18);
    const sleeve = new THREE.Mesh(sleeveGeo, this.labCoatMaterial);
    sleeve.position.set(0, -0.16, 0.02);
    sleeve.rotation.x = 0.45;
    handGroup.add(sleeve);

    // 2. Beaded Nitrile Cuff Ring
    const cuffGeo = new THREE.TorusGeometry(0.044, 0.007, 12, 24);
    const cuff = new THREE.Mesh(cuffGeo, this.cuffMaterial);
    cuff.position.set(0, -0.035, 0.01);
    cuff.rotation.x = Math.PI / 2;
    handGroup.add(cuff);

    // 3. Glove Palm (Anatomically tapered box)
    const palmGeo = new THREE.BoxGeometry(0.068, 0.072, 0.026);
    const palm = new THREE.Mesh(palmGeo, this.gloveMaterial);
    palm.position.set(0, 0.025, 0);
    palm.castShadow = true;
    handGroup.add(palm);

    // Thenar eminence (thumb muscle pad)
    const thenarGeo = new THREE.SphereGeometry(0.022, 12, 10);
    const thenar = new THREE.Mesh(thenarGeo, this.gloveMaterial);
    thenar.scale.set(1.1, 1.4, 0.8);
    thenar.position.set(sign * 0.026, 0.01, 0.008);
    thenar.castShadow = true;
    handGroup.add(thenar);

    // 4. Articulated Thumb
    const thumbBase = new THREE.Group();
    thumbBase.position.set(sign * 0.036, 0.018, 0.008);
    thumbBase.rotation.set(0.3, sign * 0.4, -sign * 0.55);

    const thumbProxGeo = new THREE.CylinderGeometry(0.009, 0.010, 0.032, 12);
    const thumbProx = new THREE.Mesh(thumbProxGeo, this.gloveMaterial);
    thumbProx.position.y = 0.016;
    thumbProx.castShadow = true;
    thumbBase.add(thumbProx);

    const thumbMid = new THREE.Group();
    thumbMid.position.y = 0.032;

    const thumbDistGeo = new THREE.CylinderGeometry(0.008, 0.009, 0.028, 12);
    const thumbDist = new THREE.Mesh(thumbDistGeo, this.gloveMaterial);
    thumbDist.position.y = 0.014;
    thumbDist.castShadow = true;
    thumbMid.add(thumbDist);

    const thumbTipGeo = new THREE.SphereGeometry(0.0085, 10, 10);
    const thumbTip = new THREE.Mesh(thumbTipGeo, this.gloveMaterial);
    thumbTip.position.y = 0.028;
    thumbTip.castShadow = true;
    thumbMid.add(thumbTip);

    thumbBase.add(thumbMid);
    handGroup.add(thumbBase);

    const thumbJoints: FingerJoints = { base: thumbBase, mid: thumbMid, len: 0.06 };
    if (isLeft) this.leftThumb = thumbJoints;
    else this.rightThumb = thumbJoints;

    // 5. Four Articulated Fingers (Index, Middle, Ring, Pinky)
    const fingerConfigs = [
      { x: sign * 0.024, len: 0.056, radius: 0.0085 }, // Index
      { x: sign * 0.008, len: 0.062, radius: 0.0090 }, // Middle
      { x: -sign * 0.008, len: 0.056, radius: 0.0082 },// Ring
      { x: -sign * 0.024, len: 0.044, radius: 0.0074 },// Pinky
    ];

    fingerConfigs.forEach((cfg) => {
      const baseGroup = new THREE.Group();
      baseGroup.position.set(cfg.x, 0.061, 0);

      // Proximal Phalanx
      const proxLen = cfg.len * 0.55;
      const proxGeo = new THREE.CylinderGeometry(cfg.radius * 0.9, cfg.radius, proxLen, 12);
      const proxMesh = new THREE.Mesh(proxGeo, this.gloveMaterial);
      proxMesh.position.y = proxLen / 2;
      proxMesh.castShadow = true;
      baseGroup.add(proxMesh);

      // Mid + Distal Phalanx
      const midGroup = new THREE.Group();
      midGroup.position.y = proxLen;

      const distLen = cfg.len * 0.45;
      const distGeo = new THREE.CylinderGeometry(cfg.radius * 0.8, cfg.radius * 0.9, distLen, 12);
      const distMesh = new THREE.Mesh(distGeo, this.gloveMaterial);
      distMesh.position.y = distLen / 2;
      distMesh.castShadow = true;
      midGroup.add(distMesh);

      // Rounded Fingertip
      const tipGeo = new THREE.SphereGeometry(cfg.radius * 0.85, 10, 10);
      const tipMesh = new THREE.Mesh(tipGeo, this.gloveMaterial);
      tipMesh.castShadow = true;
      tipMesh.position.y = distLen;
      midGroup.add(tipMesh);

      baseGroup.add(midGroup);
      handGroup.add(baseGroup);

      fingersArray.push({ base: baseGroup, mid: midGroup, len: cfg.len });
    });

    if (isLeft) this.leftFingers = fingersArray;
    else this.rightFingers = fingersArray;
  }

  /**
   * Set finger curl amount (0.0 = fully open, 0.35 = relaxed idle, 0.85 = tight grasp)
   */
  public setFingerCurl(isLeft: boolean, curl: number) {
    const fingers = isLeft ? this.leftFingers : this.rightFingers;
    const thumb = isLeft ? this.leftThumb : this.rightThumb;

    // Curl fingers forward around X axis
    fingers.forEach((f, idx) => {
      // Natural progression: pinky curls slightly more than index
      const factor = 1.0 + idx * 0.08;
      f.base.rotation.x = -curl * factor * 0.9;
      f.mid.rotation.x = -curl * factor * 1.1;
    });

    // Thumb curls inward
    if (thumb) {
      thumb.base.rotation.x = 0.25 - curl * 0.3;
      thumb.mid.rotation.x = -curl * 0.8;
    }
  }

  /**
   * Smooth idle breathing / subtle weight sway when not in an action
   */
  public update(delta: number = 0.016) {
    if (this.isInteracting) return;

    this.idleTime += delta * 1.4;

    const bobY = Math.sin(this.idleTime) * 0.003;
    const swayX = Math.cos(this.idleTime * 0.8) * 0.002;

    this.leftHand.position.y = this.leftRestPos.y + bobY;
    this.leftHand.position.x = this.leftRestPos.x + swayX;

    this.rightHand.position.y = this.rightRestPos.y + bobY * 1.1;
    this.rightHand.position.x = this.rightRestPos.x - swayX;
  }

  // ═══════════════════════════════════════════════════════════════════
  //  PHYSICAL LABORATORY KINEMATIC ANIMATIONS
  // ═══════════════════════════════════════════════════════════════════

  /**
   * Helper smooth ease-in-out easing
   */
  private ease(p: number): number {
    return p < 0.5 ? 2 * p * p : -1 + (4 - 2 * p) * p;
  }

  /**
   * 1. Pick up reagent bottle with one hand, lift, tilt & pour liquid into target container, return bottle to bench.
   */
  public animatePickAndPour(options: {
    reachTargetInCam: THREE.Vector3;
    pourTargetInCam: THREE.Vector3;
    onGrip: () => void;
    onPourStart: () => void;
    onPourEnd: () => void;
    onRelease: () => void;
    onBottleMove: (pos: THREE.Vector3, rotZ: number) => void;
    onComplete?: () => void;
  }) {
    this.isInteracting = true;
    let frame = 0;
    const totalFrames = 130; // ~2.1 seconds at 60fps

    const startPos = this.rightRestPos.clone();
    const startRot = this.rightRestRot.clone();
    const reachPos = options.reachTargetInCam.clone();
    const pourPos = options.pourTargetInCam.clone();

    let hasGripped = false;
    let hasStartedPour = false;
    let hasEndedPour = false;
    let hasReleased = false;

    const step = () => {
      frame++;
      const p = frame / totalFrames;

      if (p <= 0.22) {
        // Phase 1: Reach toward bottle & open fingers slightly
        const sub = this.ease(p / 0.22);
        this.rightHand.position.lerpVectors(startPos, reachPos, sub);
        this.rightHand.rotation.x = THREE.MathUtils.lerp(startRot.x, 0.1, sub);
        this.rightHand.rotation.y = THREE.MathUtils.lerp(startRot.y, -0.2, sub);
        this.setFingerCurl(false, THREE.MathUtils.lerp(0.35, 0.15, sub));
      } else if (p <= 0.32) {
        // Phase 2: Grip bottle neck firmly
        const sub = this.ease((p - 0.22) / 0.10);
        this.setFingerCurl(false, THREE.MathUtils.lerp(0.15, 0.85, sub));
        if (!hasGripped && sub > 0.8) {
          hasGripped = true;
          options.onGrip();
        }
      } else if (p <= 0.50) {
        // Phase 3: Lift bottle up and move above receiving vessel
        const sub = this.ease((p - 0.32) / 0.18);
        this.rightHand.position.lerpVectors(reachPos, pourPos, sub);
        // Tilt hand to begin pouring
        const tilt = THREE.MathUtils.lerp(0, -0.95, sub);
        this.rightHand.rotation.z = tilt;
        options.onBottleMove(this.rightHand.position, tilt);

        if (!hasStartedPour && sub > 0.85) {
          hasStartedPour = true;
          options.onPourStart();
        }
      } else if (p <= 0.68) {
        // Phase 4: Pour liquid stream (subtle pouring pulse)
        const sub = (p - 0.50) / 0.18;
        const jiggle = Math.sin(sub * Math.PI * 6) * 0.04;
        this.rightHand.rotation.z = -0.95 + jiggle;
        options.onBottleMove(this.rightHand.position, this.rightHand.rotation.z);
      } else if (p <= 0.78) {
        // Phase 5: Tilt bottle upright, end pouring
        const sub = this.ease((p - 0.68) / 0.10);
        if (!hasEndedPour) {
          hasEndedPour = true;
          options.onPourEnd();
        }
        const tilt = THREE.MathUtils.lerp(-0.95, 0, sub);
        this.rightHand.rotation.z = tilt;
        this.rightHand.position.y = pourPos.y + (1 - sub) * 0.02;
        options.onBottleMove(this.rightHand.position, tilt);
      } else if (p <= 0.90) {
        // Phase 6: Carry bottle back down onto bench slot
        const sub = this.ease((p - 0.78) / 0.12);
        this.rightHand.position.lerpVectors(pourPos, reachPos, sub);
        this.rightHand.rotation.z = THREE.MathUtils.lerp(0, startRot.z, sub * 0.5);
        options.onBottleMove(this.rightHand.position, 0);

        if (sub > 0.8 && !hasReleased) {
          hasReleased = true;
          options.onRelease();
          this.setFingerCurl(false, 0.2);
        }
      } else {
        // Phase 7: Return right hand to rest position
        const sub = this.ease((p - 0.90) / 0.10);
        this.rightHand.position.lerpVectors(reachPos, startPos, sub);
        this.rightHand.rotation.x = THREE.MathUtils.lerp(0.1, startRot.x, sub);
        this.rightHand.rotation.y = THREE.MathUtils.lerp(-0.2, startRot.y, sub);
        this.rightHand.rotation.z = THREE.MathUtils.lerp(startRot.z * 0.5, startRot.z, sub);
        this.setFingerCurl(false, THREE.MathUtils.lerp(0.2, 0.35, sub));
      }

      if (frame < totalFrames) {
        requestAnimationFrame(step);
      } else {
        this.resetToRest();
        this.isInteracting = false;
        if (options.onComplete) options.onComplete();
      }
    };

    step();
  }

  /**
   * 2. Pick up suspended tube by thread, carry to flask, lower inside.
   */
  public animateSuspendTube(options: {
    tubeRackInCam: THREE.Vector3;
    flaskMouthInCam: THREE.Vector3;
    onGripThread: () => void;
    onMoveTube: (pos: THREE.Vector3) => void;
    onRelease: () => void;
    onComplete?: () => void;
  }) {
    this.isInteracting = true;
    let frame = 0;
    const totalFrames = 120; // ~2s

    const rightStart = this.rightRestPos.clone();
    const rightStartRot = this.rightRestRot.clone();

    // Right hand reaches for thread above the rack
    const tubePickPos = options.tubeRackInCam.clone();
    tubePickPos.y += 0.08;
    tubePickPos.x += 0.02;

    // Above flask mouth
    const aboveFlaskPos = options.flaskMouthInCam.clone();
    aboveFlaskPos.y += 0.12;

    // Lowered into neck
    const loweredInFlaskPos = options.flaskMouthInCam.clone();
    loweredInFlaskPos.y += 0.03;

    let hasGripped = false;
    let hasReleased = false;

    const step = () => {
      frame++;
      const p = frame / totalFrames;

      if (p <= 0.25) {
        // Right hand reaches up to thread; left hand rests safely
        const sub = this.ease(p / 0.25);
        this.rightHand.position.lerpVectors(rightStart, tubePickPos, sub);
        this.rightHand.rotation.x = THREE.MathUtils.lerp(rightStartRot.x, 0.05, sub);
        this.rightHand.rotation.y = THREE.MathUtils.lerp(rightStartRot.y, -0.2, sub);
        this.setFingerCurl(false, THREE.MathUtils.lerp(0.35, 0.15, sub));
      } else if (p <= 0.35) {
        // Pinch thread
        const sub = this.ease((p - 0.25) / 0.10);
        this.setFingerCurl(false, THREE.MathUtils.lerp(0.15, 0.75, sub));
        if (!hasGripped && sub > 0.8) {
          hasGripped = true;
          options.onGripThread();
        }
      } else if (p <= 0.60) {
        // Lift tube up and carry directly above flask mouth
        const sub = this.ease((p - 0.35) / 0.25);
        this.rightHand.position.lerpVectors(tubePickPos, aboveFlaskPos, sub);
        options.onMoveTube(this.rightHand.position);
      } else if (p <= 0.80) {
        // Carefully lower tube straight down into the neck of the flask
        const sub = this.ease((p - 0.60) / 0.20);
        this.rightHand.position.lerpVectors(aboveFlaskPos, loweredInFlaskPos, sub);
        options.onMoveTube(this.rightHand.position);

        if (sub > 0.85 && !hasReleased) {
          hasReleased = true;
          options.onRelease();
          this.setFingerCurl(false, 0.2);
        }
      } else {
        // Return right hand back to rest
        const sub = this.ease((p - 0.80) / 0.20);
        this.rightHand.position.lerpVectors(loweredInFlaskPos, rightStart, sub);
        this.rightHand.rotation.x = THREE.MathUtils.lerp(0.05, rightStartRot.x, sub);
        this.rightHand.rotation.y = THREE.MathUtils.lerp(-0.2, rightStartRot.y, sub);
        this.setFingerCurl(false, THREE.MathUtils.lerp(0.2, 0.35, sub));
      }

      if (frame < totalFrames) {
        requestAnimationFrame(step);
      } else {
        this.resetToRest();
        this.isInteracting = false;
        if (options.onComplete) options.onComplete();
      }
    };

    step();
  }

  /**
   * 3. Pick rubber cork from bench, move over flask mouth, insert firmly.
   */
  public animateSealCork(options: {
    corkBenchInCam: THREE.Vector3;
    flaskMouthInCam: THREE.Vector3;
    onGripCork: () => void;
    onMoveCork: (pos: THREE.Vector3) => void;
    onPressCork: () => void;
    onRelease: () => void;
    onComplete?: () => void;
  }) {
    this.isInteracting = true;
    let frame = 0;
    const totalFrames = 110;

    const rightStart = this.rightRestPos.clone();
    const rightStartRot = this.rightRestRot.clone();

    const corkPickPos = options.corkBenchInCam.clone();
    corkPickPos.y += 0.02;

    const aboveMouthPos = options.flaskMouthInCam.clone();
    aboveMouthPos.y += 0.09;
    const mouthInsertPos = options.flaskMouthInCam.clone();
    mouthInsertPos.y += 0.03;

    let hasGripped = false;
    let hasPressed = false;
    let hasReleased = false;

    const step = () => {
      frame++;
      const p = frame / totalFrames;

      if (p <= 0.25) {
        // Right hand reaches for cork on bench; left hand stays safely at rest
        const sub = this.ease(p / 0.25);
        this.rightHand.position.lerpVectors(rightStart, corkPickPos, sub);
        this.rightHand.rotation.x = THREE.MathUtils.lerp(rightStartRot.x, 0.1, sub);
        this.setFingerCurl(false, THREE.MathUtils.lerp(0.35, 0.15, sub));
      } else if (p <= 0.35) {
        // Grip cork
        const sub = this.ease((p - 0.25) / 0.10);
        this.setFingerCurl(false, THREE.MathUtils.lerp(0.15, 0.85, sub));
        if (!hasGripped && sub > 0.8) {
          hasGripped = true;
          options.onGripCork();
        }
      } else if (p <= 0.60) {
        // Lift cork above flask neck mouth
        const sub = this.ease((p - 0.35) / 0.25);
        this.rightHand.position.lerpVectors(corkPickPos, aboveMouthPos, sub);
        options.onMoveCork(this.rightHand.position);
      } else if (p <= 0.76) {
        // Push cork down firmly into mouth
        const sub = this.ease((p - 0.60) / 0.16);
        this.rightHand.position.lerpVectors(aboveMouthPos, mouthInsertPos, sub);
        options.onMoveCork(this.rightHand.position);

        if (sub > 0.85 && !hasPressed) {
          hasPressed = true;
          options.onPressCork();
        }
      } else if (p <= 0.84) {
        // Release cork
        const sub = (p - 0.76) / 0.08;
        this.setFingerCurl(false, THREE.MathUtils.lerp(0.85, 0.2, sub));
        if (!hasReleased && sub > 0.7) {
          hasReleased = true;
          options.onRelease();
        }
      } else {
        // Return right hand back to rest
        const sub = this.ease((p - 0.84) / 0.16);
        this.rightHand.position.lerpVectors(mouthInsertPos, rightStart, sub);
        this.rightHand.rotation.x = THREE.MathUtils.lerp(0.1, rightStartRot.x, sub);
        this.setFingerCurl(false, THREE.MathUtils.lerp(0.2, 0.35, sub));
      }

      if (frame < totalFrames) {
        requestAnimationFrame(step);
      } else {
        this.resetToRest();
        this.isInteracting = false;
        if (options.onComplete) options.onComplete();
      }
    };

    step();
  }

  /**
   * 4. Pick up sealed flask, carry smoothly across bench, place onto digital scale pan.
   */
  public animatePickAndCarryFlask(options: {
    fromInCam: THREE.Vector3;
    toInCam: THREE.Vector3;
    onGrip: () => void;
    onMoveFlask: (pos: THREE.Vector3) => void;
    onPlace: () => void;
    onComplete?: () => void;
  }) {
    this.isInteracting = true;
    let frame = 0;
    const totalFrames = 130;

    const leftStart = this.leftRestPos.clone();
    const rightStart = this.rightRestPos.clone();

    // Hands grip flask from both sides (left supports lower base, right holds neck)
    const leftGripFrom = new THREE.Vector3(options.fromInCam.x - 0.11, options.fromInCam.y + 0.03, options.fromInCam.z);
    const rightGripFrom = new THREE.Vector3(options.fromInCam.x + 0.08, options.fromInCam.y + 0.12, options.fromInCam.z);

    // Carry arc waypoint (lift upward mid-air)
    const midX = (options.fromInCam.x + options.toInCam.x) / 2;
    const midY = Math.max(options.fromInCam.y, options.toInCam.y) + 0.10;
    const midZ = (options.fromInCam.z + options.toInCam.z) / 2;

    const leftGripTo = new THREE.Vector3(options.toInCam.x - 0.11, options.toInCam.y + 0.03, options.toInCam.z);
    const rightGripTo = new THREE.Vector3(options.toInCam.x + 0.08, options.toInCam.y + 0.12, options.toInCam.z);

    let hasGripped = false;
    let hasPlaced = false;

    const currentFlaskPos = options.fromInCam.clone();

    const step = () => {
      frame++;
      const p = frame / totalFrames;

      if (p <= 0.22) {
        // Move hands to flask
        const sub = this.ease(p / 0.22);
        this.leftHand.position.lerpVectors(leftStart, leftGripFrom, sub);
        this.rightHand.position.lerpVectors(rightStart, rightGripFrom, sub);
        this.setFingerCurl(true, THREE.MathUtils.lerp(0.35, 0.15, sub));
        this.setFingerCurl(false, THREE.MathUtils.lerp(0.35, 0.15, sub));
      } else if (p <= 0.32) {
        // Grip flask securely
        const sub = this.ease((p - 0.22) / 0.10);
        this.setFingerCurl(true, THREE.MathUtils.lerp(0.15, 0.85, sub));
        this.setFingerCurl(false, THREE.MathUtils.lerp(0.15, 0.85, sub));
        if (!hasGripped && sub > 0.8) {
          hasGripped = true;
          options.onGrip();
        }
      } else if (p <= 0.75) {
        // Carry flask along smooth arc to scale
        const sub = this.ease((p - 0.32) / 0.43);

        const q0 = options.fromInCam;
        const q1 = new THREE.Vector3(midX, midY, midZ);
        const q2 = options.toInCam;

        currentFlaskPos.x = (1 - sub) * (1 - sub) * q0.x + 2 * (1 - sub) * sub * q1.x + sub * sub * q2.x;
        currentFlaskPos.y = (1 - sub) * (1 - sub) * q0.y + 2 * (1 - sub) * sub * q1.y + sub * sub * q2.y;
        currentFlaskPos.z = (1 - sub) * (1 - sub) * q0.z + 2 * (1 - sub) * sub * q1.z + sub * sub * q2.z;

        this.leftHand.position.set(currentFlaskPos.x - 0.11, currentFlaskPos.y + 0.03, currentFlaskPos.z);
        this.rightHand.position.set(currentFlaskPos.x + 0.08, currentFlaskPos.y + 0.12, currentFlaskPos.z);

        options.onMoveFlask(currentFlaskPos);
      } else if (p <= 0.85) {
        // Place onto scale pan & release grip
        const sub = (p - 0.75) / 0.10;
        this.setFingerCurl(true, THREE.MathUtils.lerp(0.85, 0.2, sub));
        this.setFingerCurl(false, THREE.MathUtils.lerp(0.85, 0.2, sub));

        if (!hasPlaced && sub > 0.5) {
          hasPlaced = true;
          options.onPlace();
        }
      } else {
        // Return both hands back to resting positions
        const sub = this.ease((p - 0.85) / 0.15);
        this.leftHand.position.lerpVectors(leftGripTo, leftStart, sub);
        this.rightHand.position.lerpVectors(rightGripTo, rightStart, sub);
        this.setFingerCurl(true, THREE.MathUtils.lerp(0.2, 0.35, sub));
        this.setFingerCurl(false, THREE.MathUtils.lerp(0.2, 0.35, sub));
      }

      if (frame < totalFrames) {
        requestAnimationFrame(step);
      } else {
        this.resetToRest();
        this.isInteracting = false;
        if (options.onComplete) options.onComplete();
      }
    };

    step();
  }

  /**
   * 5. Two-handed lift, invert upside down (180°), swirl, mix reactants, and set back down.
   */
  public animateTwoHandedInvertAndSwirl(options: {
    flaskInCam: THREE.Vector3;
    onGrip: () => void;
    onRotateFlask: (angleZ: number, liftY: number) => void;
    onInvertReaction: () => void;
    onComplete?: () => void;
  }) {
    this.isInteracting = true;
    let frame = 0;
    const totalFrames = 150; // ~2.5s

    const leftStart = this.leftRestPos.clone();
    const rightStart = this.rightRestPos.clone();

    const leftGrip = new THREE.Vector3(options.flaskInCam.x - 0.08, options.flaskInCam.y + 0.03, options.flaskInCam.z);
    const rightGrip = new THREE.Vector3(options.flaskInCam.x + 0.07, options.flaskInCam.y + 0.13, options.flaskInCam.z);

    const eyeLevelY = options.flaskInCam.y + 0.16;

    let hasInvertedReaction = false;

    const step = () => {
      frame++;
      const p = frame / totalFrames;

      if (p <= 0.18) {
        // Reach to flask
        const sub = this.ease(p / 0.18);
        this.leftHand.position.lerpVectors(leftStart, leftGrip, sub);
        this.rightHand.position.lerpVectors(rightStart, rightGrip, sub);
        this.setFingerCurl(true, THREE.MathUtils.lerp(0.35, 0.85, sub));
        this.setFingerCurl(false, THREE.MathUtils.lerp(0.35, 0.85, sub));
        if (sub > 0.9) options.onGrip();
      } else if (p <= 0.35) {
        // Lift to eye level
        const sub = this.ease((p - 0.18) / 0.17);
        const currY = THREE.MathUtils.lerp(options.flaskInCam.y, eyeLevelY, sub);
        this.leftHand.position.y = currY + 0.03;
        this.rightHand.position.y = currY + 0.13;
        options.onRotateFlask(0, currY - options.flaskInCam.y);
      } else if (p <= 0.52) {
        // Invert flask upside down (180° rotation)
        const sub = this.ease((p - 0.35) / 0.17);
        const rotZ = sub * Math.PI;
        this.leftHand.rotation.z = rotZ * 0.8;
        this.rightHand.rotation.z = rotZ * 0.8;
        options.onRotateFlask(rotZ, eyeLevelY - options.flaskInCam.y);

        if (!hasInvertedReaction && sub > 0.8) {
          hasInvertedReaction = true;
          options.onInvertReaction();
        }
      } else if (p <= 0.70) {
        // Swirl in circle while inverted (BaSO4 precipitate forms!)
        const sub = (p - 0.52) / 0.18;
        const swirlAngle = sub * Math.PI * 4;
        const swirlX = Math.sin(swirlAngle) * 0.02;
        const swirlY = Math.cos(swirlAngle) * 0.015;

        this.leftHand.position.x = leftGrip.x + swirlX;
        this.leftHand.position.y = eyeLevelY + 0.03 + swirlY;
        this.rightHand.position.x = rightGrip.x + swirlX;
        this.rightHand.position.y = eyeLevelY + 0.13 + swirlY;

        options.onRotateFlask(Math.PI, eyeLevelY - options.flaskInCam.y + swirlY);
      } else if (p <= 0.85) {
        // Invert back upright
        const sub = this.ease((p - 0.70) / 0.15);
        const rotZ = (1 - sub) * Math.PI;
        this.leftHand.rotation.z = rotZ * 0.8;
        this.rightHand.rotation.z = rotZ * 0.8;
        options.onRotateFlask(rotZ, eyeLevelY - options.flaskInCam.y);
      } else if (p <= 0.92) {
        // Lower flask back to bench surface
        const sub = this.ease((p - 0.85) / 0.07);
        const currY = THREE.MathUtils.lerp(eyeLevelY, options.flaskInCam.y, sub);
        this.leftHand.position.y = currY + 0.03;
        this.rightHand.position.y = currY + 0.13;
        options.onRotateFlask(0, currY - options.flaskInCam.y);
        this.setFingerCurl(true, THREE.MathUtils.lerp(0.85, 0.2, sub));
        this.setFingerCurl(false, THREE.MathUtils.lerp(0.85, 0.2, sub));
      } else {
        // Return both hands back to rest
        const sub = this.ease((p - 0.92) / 0.08);
        this.leftHand.position.lerpVectors(leftGrip, leftStart, sub);
        this.rightHand.position.lerpVectors(rightGrip, rightStart, sub);
        this.leftHand.rotation.z = THREE.MathUtils.lerp(this.leftHand.rotation.z, this.leftRestRot.z, sub);
        this.rightHand.rotation.z = THREE.MathUtils.lerp(this.rightHand.rotation.z, this.rightRestRot.z, sub);
        this.setFingerCurl(true, THREE.MathUtils.lerp(0.2, 0.35, sub));
        this.setFingerCurl(false, THREE.MathUtils.lerp(0.2, 0.35, sub));
      }

      if (frame < totalFrames) {
        requestAnimationFrame(step);
      } else {
        this.resetToRest();
        this.isInteracting = false;
        if (options.onComplete) options.onComplete();
      }
    };

    step();
  }
}
