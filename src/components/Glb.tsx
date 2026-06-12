import { useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { RigidBody } from "@react-three/rapier";
import * as THREE from "three";

/** Shared renderer for Kenney kit GLBs with optional fixed collider */
export function Glb({
  url,
  position,
  rotationY = 0,
  scale = 1,
  collider,
  shadow = true,
}: {
  url: string;
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
  collider?: "cuboid" | "trimesh" | "hull";
  shadow?: boolean;
}) {
  const { scene } = useGLTF(url);
  const obj = useMemo(() => {
    const c = scene.clone(true);
    c.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.castShadow = shadow;
        m.receiveShadow = true;
        // some Kenney kits export metallicFactor=1 which renders near-black
        const mat = m.material as THREE.MeshStandardMaterial;
        if (mat?.isMeshStandardMaterial && mat.metalness > 0.5) mat.metalness = 0;
      }
    });
    return c;
  }, [scene, shadow]);

  const inner = (
    <primitive object={obj} position={position} rotation={[0, rotationY, 0]} scale={scale} />
  );
  if (collider) {
    return (
      <RigidBody type="fixed" colliders={collider}>
        {inner}
      </RigidBody>
    );
  }
  return inner;
}
