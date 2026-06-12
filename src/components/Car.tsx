import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import {
  RigidBody,
  useRapier,
  useBeforePhysicsStep,
  CuboidCollider,
} from "@react-three/rapier";
import type { RapierRigidBody } from "@react-three/rapier";
import * as THREE from "three";
import { input, useGame } from "../store";
import { getVehicle, VEHICLES, type VehicleSpec } from "../vehicles";

const SPAWN: [number, number, number] = [0, 1.4, 0];
const SUSPENSION_REST = 0.4;

VEHICLES.forEach((v) => useGLTF.preload(v.file));

const _camTarget = new THREE.Vector3();
const _camPos = new THREE.Vector3();
const _back = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _up = new THREE.Vector3();
const _euler = new THREE.Euler();

function useVehicleModel(spec: VehicleSpec) {
  const { scene } = useGLTF(spec.file);
  return useMemo(() => {
    const body = scene.clone(true);
    body.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) m.castShadow = true;
    });
    const wheels: { node: THREE.Object3D; ref: number; steer: boolean }[] = [];
    for (const wn of spec.wheelNodes) {
      const node = body.getObjectByName(wn.name);
      if (!node) continue;
      node.removeFromParent();
      node.position.set(0, 0, 0);
      node.rotation.set(0, 0, 0);
      wheels.push({ node, ref: wn.ref, steer: !!wn.steer });
    }
    // motorcycle fork steers with the front wheel
    const fork = body.getObjectByName("fork") ?? null;
    return { body, wheels, fork };
  }, [scene, spec]);
}

export function Car() {
  const vehicleId = useGame((s) => s.vehicleId);
  const spec = getVehicle(vehicleId);
  const model = useVehicleModel(spec);

  const chassisRef = useRef<RapierRigidBody>(null);
  const vehicleRef = useRef<ReturnType<
    ReturnType<typeof useRapier>["world"]["createVehicleController"]
  > | null>(null);
  const wheelRefs = useRef<(THREE.Group | null)[]>([]);
  const spinRefs = useRef<(THREE.Group | null)[]>([]);
  const { world } = useRapier();
  const smoothedCam = useRef(new THREE.Vector3(0, 6, -12));
  const smoothedTarget = useRef(new THREE.Vector3());
  const flippedFor = useRef(0);

  useEffect(() => {
    if (!chassisRef.current) return;
    const vehicle = world.createVehicleController(chassisRef.current);

    // 4 raycast wheels (motorcycle uses invisible outriggers for stability)
    const points: [number, number, number][] = [
      [-spec.wheelX, -0.05, spec.frontZ], // 0 front
      [spec.wheelX, -0.05, spec.frontZ], // 1 front
      [-spec.wheelX, -0.05, spec.backZ], // 2 rear
      [spec.wheelX, -0.05, spec.backZ], // 3 rear
    ];
    points.forEach((pos) => {
      vehicle.addWheel(
        { x: pos[0], y: pos[1], z: pos[2] },
        { x: 0, y: -1, z: 0 },
        { x: 1, y: 0, z: 0 },
        SUSPENSION_REST,
        spec.radius
      );
    });

    for (let i = 0; i < 4; i++) {
      vehicle.setWheelSuspensionStiffness(i, 30);
      vehicle.setWheelMaxSuspensionTravel(i, 0.4);
      vehicle.setWheelSuspensionCompression(i, 1.8);
      vehicle.setWheelSuspensionRelaxation(i, 2.6);
      vehicle.setWheelMaxSuspensionForce(i, 18000);
      vehicle.setWheelFrictionSlip(i, 3.5);
      vehicle.setWheelSideFrictionStiffness(i, 1);
    }

    vehicleRef.current = vehicle;
    return () => {
      world.removeVehicleController(vehicle);
      vehicleRef.current = null;
    };
  }, [world, spec]);

  useBeforePhysicsStep(() => {
    const vehicle = vehicleRef.current;
    const chassis = chassisRef.current;
    if (!vehicle || !chassis) return;

    // ── reset ──
    if (input.reset) {
      input.reset = false;
      chassis.setTranslation({ x: SPAWN[0], y: SPAWN[1], z: SPAWN[2] }, true);
      chassis.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
      chassis.setLinvel({ x: 0, y: 0, z: 0 }, true);
      chassis.setAngvel({ x: 0, y: 0, z: 0 }, true);
    }

    // ── auto-unflip: if the car is on its side/roof for ~4 s, right it ──
    {
      const r = chassis.rotation();
      _q.set(r.x, r.y, r.z, r.w);
      _up.set(0, 1, 0).applyQuaternion(_q);
      if (_up.y < 0.35) {
        flippedFor.current += world.timestep;
        if (flippedFor.current > 4) {
          flippedFor.current = 0;
          const t = chassis.translation();
          _euler.setFromQuaternion(_q, "YXZ");
          const yaw = _euler.y; // keep heading, zero roll/pitch
          _q.setFromEuler(_euler.set(0, yaw, 0));
          chassis.setTranslation({ x: t.x, y: t.y + 1.2, z: t.z }, true);
          chassis.setRotation({ x: _q.x, y: _q.y, z: _q.z, w: _q.w }, true);
          chassis.setLinvel({ x: 0, y: 0, z: 0 }, true);
          chassis.setAngvel({ x: 0, y: 0, z: 0 }, true);
        }
      } else {
        flippedFor.current = 0;
      }
    }

    const accel = (input.forward ? 1 : 0) - (input.back ? 1 : 0);
    const steer = (input.left ? 1 : 0) - (input.right ? 1 : 0);

    const engineForce = -accel * spec.engine; // rapier wheel force is negative-forward here
    // rear wheel drive
    vehicle.setWheelEngineForce(2, engineForce);
    vehicle.setWheelEngineForce(3, engineForce);

    // steering on front wheels, eased
    const target = steer * 0.55;
    const current = vehicle.wheelSteering(0) ?? 0;
    const next = THREE.MathUtils.lerp(current, target, 0.25);
    vehicle.setWheelSteering(0, next);
    vehicle.setWheelSteering(1, next);

    const brakeForce = input.brake ? 0.9 : accel === 0 ? 0.12 : 0;
    for (let i = 0; i < 4; i++) vehicle.setWheelBrake(i, brakeForce);

    vehicle.updateVehicle(world.timestep);
  });

  useFrame((state, delta) => {
    const vehicle = vehicleRef.current;
    const chassis = chassisRef.current;
    if (!vehicle || !chassis) return;

    // ── wheel visuals ──
    const steering = vehicle.wheelSteering(0) ?? 0;
    model.wheels.forEach((w, i) => {
      const g = wheelRefs.current[i];
      const s = spinRefs.current[i];
      const wn = spec.wheelNodes[i];
      if (!g || !s) return;
      const suspension = vehicle.wheelSuspensionLength(w.ref) ?? SUSPENSION_REST;
      g.position.set(wn.x, -0.05 - suspension, wn.z);
      g.rotation.y = w.steer ? steering : 0;
      const spin = vehicle.wheelRotation(w.ref) ?? 0;
      s.rotation.x = -spin;
    });
    if (model.fork) model.fork.rotation.y = steering;

    // ── chase camera ──
    const t = chassis.translation();
    const r = chassis.rotation();
    if (import.meta.env.DEV) {
      (window as unknown as Record<string, unknown>).__car = [t.x, t.y, t.z];
      (window as unknown as Record<string, unknown>).__chassis = chassis;
      const ov = (window as unknown as Record<string, unknown>).__camOverride as
        | number[]
        | undefined;
      if (ov) {
        state.camera.position.set(ov[0], ov[1], ov[2]);
        state.camera.lookAt(ov[3], ov[4], ov[5]);
        return;
      }
    }
    _q.set(r.x, r.y, r.z, r.w);
    _back.set(0, 0, 1).applyQuaternion(_q); // forward dir
    _back.y = 0;
    _back.normalize();

    _camPos.set(t.x, t.y, t.z).addScaledVector(_back, -8.5); // behind the car
    _camPos.y = t.y + 4.5;

    const lerp = 1 - Math.pow(0.001, delta);
    smoothedCam.current.lerp(_camPos, lerp * 0.8);
    _camTarget.set(t.x, t.y + 1, t.z);
    smoothedTarget.current.lerp(_camTarget, lerp);

    state.camera.position.copy(smoothedCam.current);
    state.camera.lookAt(smoothedTarget.current);
  });

  return (
    <RigidBody
      ref={chassisRef}
      name="car"
      position={SPAWN}
      colliders={false}
      angularDamping={0.6}
      linearDamping={0.05}
      canSleep={false}
    >
      {/* collision shape (wheels are raycast-only, no colliders) — kept light */}
      <CuboidCollider
        args={[spec.chassis.hw, spec.chassis.hh, spec.chassis.hl]}
        position={[0, spec.chassis.y, 0]}
        mass={1}
      />
      {/* low ballast: most of the mass sits near the axles so the engine
          torque can't pitch the nose up (anti-wheelie) */}
      <CuboidCollider
        args={[spec.chassis.hw * 0.9, 0.12, spec.chassis.hl * 0.9]}
        position={[0, -0.18, 0.25]}
        mass={9}
      />
      {/* Kenney GLB body (wheels removed, positioned separately) */}
      <group position={[0, spec.bodyY, 0]} scale={spec.scale}>
        <primitive object={model.body} />
      </group>

      {/* wheels driven by raycast vehicle state */}
      {model.wheels.map((w, i) => (
        <group key={`${spec.id}-${i}`} ref={(el) => (wheelRefs.current[i] = el)}>
          <group ref={(el) => (spinRefs.current[i] = el)} scale={spec.scale}>
            <primitive object={w.node} />
          </group>
        </group>
      ))}
    </RigidBody>
  );
}
