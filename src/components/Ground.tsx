import { CuboidCollider, RigidBody } from "@react-three/rapier";
import { THEME } from "../config";

// world spans roughly x -100..100, z -90..165 (city + plazas + race track)
export function Ground() {
  return (
    <>
      <RigidBody type="fixed" friction={1.1}>
        {/* physics ground, top at y = 0 (extends east onto the beach) */}
        <CuboidCollider args={[130, 0.5, 150]} position={[4, -0.5, 40]} />
        {/* outer walls — the east wall sits at the waterline */}
        <CuboidCollider args={[1, 6, 150]} position={[-105, 2, 40]} />
        <CuboidCollider args={[1, 6, 150]} position={[133, 2, 40]} />
        <CuboidCollider args={[130, 6, 1]} position={[4, 2, -95]} />
        <CuboidCollider args={[130, 6, 1]} position={[4, 2, 172]} />
      </RigidBody>
      {/* visible grass — covers the land, stops where the beach begins (x ≈ 96) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-152, -0.02, 40]} receiveShadow>
        <planeGeometry args={[496, 800]} />
        <meshStandardMaterial color={THEME.ground} roughness={1} />
      </mesh>
    </>
  );
}
