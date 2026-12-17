/**
 * ═══════════════════════════════════════════════════════════════════
 *  VirtualVigyan — WebXR 6-DOF Motion Controller Manager
 * ═══════════════════════════════════════════════════════════════════
 *  Handles native WebXR immersive VR sessions for Meta Quest, Pico,
 *  and PC VR headsets with motion-tracked controllers, laser pointers,
 *  trigger (select) events, squeeze (grip) events and haptic feedback.
 * ═══════════════════════════════════════════════════════════════════
 */

import * as THREE from 'three';

export type ControllerEventCallback = (raycaster: THREE.Raycaster) => void;

export class WebXRControllerManager {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;

  public controller1: THREE.XRTargetRaySpace;
  public controller2: THREE.XRTargetRaySpace;
  public controllerGrip1: THREE.XRGripSpace;
  public controllerGrip2: THREE.XRGripSpace;

  public raycaster: THREE.Raycaster = new THREE.Raycaster();
  private selectStartCallbacks: ControllerEventCallback[] = [];
  private selectEndCallbacks: ControllerEventCallback[] = [];
  private squeezeStartCallbacks: ControllerEventCallback[] = [];
  private squeezeEndCallbacks: ControllerEventCallback[] = [];
  private prevCapPressed = false;
  private boundHandlers: Array<{ target: THREE.XRTargetRaySpace; type: string; fn: () => void }> = [];

  constructor(renderer: THREE.WebGLRenderer, scene: THREE.Scene) {
    this.renderer = renderer;
    this.scene = scene;

    const bind = (ctrl: THREE.XRTargetRaySpace, type: string, cbs: ControllerEventCallback[], haptic: boolean) => {
      const fn = () => this.handleEvent(ctrl, cbs, haptic);
      ctrl.addEventListener(type as any, fn);
      this.boundHandlers.push({ target: ctrl, type, fn });
    };

    // Controller 1 (Right Hand)
    this.controller1 = this.renderer.xr.getController(0);
    bind(this.controller1, 'selectstart', this.selectStartCallbacks, true);
    bind(this.controller1, 'selectend', this.selectEndCallbacks, false);
    bind(this.controller1, 'squeezestart', this.squeezeStartCallbacks, true);
    bind(this.controller1, 'squeezeend', this.squeezeEndCallbacks, false);
    this.scene.add(this.controller1);

    // Controller 2 (Left Hand)
    this.controller2 = this.renderer.xr.getController(1);
    bind(this.controller2, 'selectstart', this.selectStartCallbacks, true);
    bind(this.controller2, 'selectend', this.selectEndCallbacks, false);
    bind(this.controller2, 'squeezestart', this.squeezeStartCallbacks, true);
    bind(this.controller2, 'squeezeend', this.squeezeEndCallbacks, false);
    this.scene.add(this.controller2);

    // Controller Grips (for rendering physical controller models)
    this.controllerGrip1 = this.renderer.xr.getControllerGrip(0);
    this.controllerGrip2 = this.renderer.xr.getControllerGrip(1);
    this.scene.add(this.controllerGrip1);
    this.scene.add(this.controllerGrip2);

    // Attach visible laser pointer rays
    this.controller1.add(this.buildLaserPointer('#0d9488'));
    this.controller2.add(this.buildLaserPointer('#2563eb'));

    // Controller grip visuals
    this.controllerGrip1.add(this.buildControllerMesh('#0f172a'));
    this.controllerGrip2.add(this.buildControllerMesh('#0f172a'));
  }

  public onSelectStart(cb: ControllerEventCallback) {
    this.selectStartCallbacks.push(cb);
  }

  public onSelectEnd(cb: ControllerEventCallback) {
    this.selectEndCallbacks.push(cb);
  }

  public onSqueezeStart(cb: ControllerEventCallback) {
    this.squeezeStartCallbacks.push(cb);
  }

  public onSqueezeEnd(cb: ControllerEventCallback) {
    this.squeezeEndCallbacks.push(cb);
  }

  private handleEvent(controller: THREE.XRTargetRaySpace, callbacks: ControllerEventCallback[], haptic: boolean) {
    if (callbacks.length === 0) return;
    const tempMatrix = new THREE.Matrix4();
    tempMatrix.identity().extractRotation(controller.matrixWorld);

    this.raycaster.ray.origin.setFromMatrixPosition(controller.matrixWorld);
    this.raycaster.ray.direction.set(0, 0, -1).applyMatrix4(tempMatrix);

    if (haptic) this.triggerHaptic(controller);

    for (const cb of callbacks) {
      cb(this.raycaster);
    }
  }

  private triggerHaptic(_controller: THREE.XRTargetRaySpace) {
    try {
      const session = this.renderer.xr.getSession();
      if (!session) return;

      for (const source of session.inputSources) {
        if (source.gamepad && source.gamepad.hapticActuators && source.gamepad.hapticActuators.length > 0) {
          const actuator = source.gamepad.hapticActuators[0] as unknown as {
            pulse?: (value: number, duration: number) => void;
          };
          actuator.pulse?.(0.6, 60);
        }
      }
    } catch {
      // Haptics optional
    }
  }

  private buildLaserPointer(color: string): THREE.Line {
    const geometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0, -2.4),
    ]);
    const material = new THREE.LineBasicMaterial({
      color: new THREE.Color(color),
      transparent: true,
      opacity: 0.65,
    });
    const line = new THREE.Line(geometry, material);
    line.raycast = () => {};
    return line;
  }

  private buildControllerMesh(color: string): THREE.Group {
    const group = new THREE.Group();

    const grip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.018, 0.12, 16),
      new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.3, metalness: 0.8 })
    );
    grip.rotation.x = Math.PI / 4;
    group.add(grip);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.045, 0.006, 12, 24),
      new THREE.MeshStandardMaterial({ color: '#2dd4bf', emissive: '#0f766e', emissiveIntensity: 0.4 })
    );
    ring.position.set(0, 0.05, -0.04);
    group.add(ring);

    return group;
  }

  public pollGamepad(
    dt: number,
    onToggleCap: () => void,
    onOrbit: (dx: number, dy: number) => void
  ): void {
    const session = this.renderer.xr.getSession();
    if (!session) return;

    let capDown = false;
    for (const source of session.inputSources) {
      const gp = source.gamepad;
      if (!gp) continue;
      // A / X / primary face buttons (index 4 or 5 on Oculus/Quest Touch)
      if (gp.buttons[4]?.pressed || gp.buttons[5]?.pressed) {
        capDown = true;
      }
      // Thumbstick axes (index 2/3 standard XR mapping)
      const axX = gp.axes[2] ?? gp.axes[0] ?? 0;
      const axY = gp.axes[3] ?? gp.axes[1] ?? 0;
      if (Math.abs(axX) > 0.18 || Math.abs(axY) > 0.18) {
        onOrbit(axX * dt * 220, axY * dt * 180);
      }
    }
    if (capDown && !this.prevCapPressed) {
      onToggleCap();
    }
    this.prevCapPressed = capDown;
  }

  public dispose(): void {
    for (const h of this.boundHandlers) {
      h.target.removeEventListener(h.type as any, h.fn);
    }
    this.boundHandlers = [];
    this.scene.remove(this.controller1, this.controller2, this.controllerGrip1, this.controllerGrip2);
  }
}
