import { useGLTF } from "@react-three/drei";
import { RigidBody } from "@react-three/rapier";
import { Glb } from "./Glb";

const A = (n: string) => `/models/arena/${n}.glb`;
["statue", "column", "banner", "trophy", "block"].forEach((n) => useGLTF.preload(A(n)));
useGLTF.preload("/models/racing/decoration-tents.glb");

function Ball({ position, color }: { position: [number, number, number]; color: string }) {
  return (
    <RigidBody colliders="ball" position={position} restitution={0.8} friction={0.6}>
      <mesh castShadow>
        <sphereGeometry args={[0.45, 24, 24]} />
        <meshStandardMaterial color={color} roughness={0.4} />
      </mesh>
    </RigidBody>
  );
}

function BlockStack({ position }: { position: [number, number, number] }) {
  const blocks: React.ReactNode[] = [];
  const colors = ["#ff7438", "#ffc24b", "#6cc24a", "#4aa3ff", "#c84aff"];
  let k = 0;
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4 - row; col++) {
      blocks.push(
        <RigidBody
          key={k}
          colliders="cuboid"
          position={[position[0] + col * 1.05 + row * 0.5, position[1] + 0.5 + row * 1.02, position[2]]}
          friction={0.8}
        >
          <mesh castShadow>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={colors[k++ % colors.length]} roughness={0.6} />
          </mesh>
        </RigidBody>
      );
    }
  }
  return <>{blocks}</>;
}

function BowlingPins({ position }: { position: [number, number, number] }) {
  const pins: [number, number][] = [
    [0, 0],
    [-0.6, 1], [0.6, 1],
    [-1.2, 2], [0, 2], [1.2, 2],
  ];
  return (
    <>
      {pins.map(([x, z], i) => (
        <RigidBody key={i} colliders="hull" position={[position[0] + x, position[1] + 0.8, position[2] + z]} friction={0.5}>
          <mesh castShadow>
            <capsuleGeometry args={[0.28, 0.9, 6, 12]} />
            <meshStandardMaterial color="#fff4e0" roughness={0.5} />
          </mesh>
        </RigidBody>
      ))}
    </>
  );
}

function Ramp({ position, rotationY = 0 }: { position: [number, number, number]; rotationY?: number }) {
  return (
    <RigidBody type="fixed" colliders="hull" position={position} rotation={[0, rotationY, 0]}>
      <mesh castShadow receiveShadow rotation={[-Math.PI / 14, 0, 0]} position={[0, 0.5, 0]}>
        <boxGeometry args={[5, 0.3, 8]} />
        <meshStandardMaterial color="#d8915c" roughness={0.8} />
      </mesh>
    </RigidBody>
  );
}

export function Props() {
  return (
    <>
      {/* spawn toys */}
      <Ball position={[3, 1, 5]} color="#ff5757" />
      <Ball position={[-3, 1, 6]} color="#4aa3ff" />
      <Ball position={[2, 1, -5]} color="#ffc24b" />

      {/* statue on the central pavement plot */}
      <Glb url={A("statue")} position={[-12, 0.48, 16]} rotationY={Math.PI} scale={3} collider="hull" />

      {/* projects plaza: columns at the corners, trophy centrepiece */}
      <Glb url={A("column")} position={[70, 0, 6]} scale={2.2} collider="cuboid" />
      <Glb url={A("column")} position={[90, 0, 6]} scale={2.2} collider="cuboid" />
      <Glb url={A("column")} position={[70, 0, 26]} scale={2.2} collider="cuboid" />
      <Glb url={A("column")} position={[90, 0, 26]} scale={2.2} collider="cuboid" />

      {/* banners on the sidewalks of the main east-west road */}
      {[24, 36, 48, 60].map((x) => (
        <group key={x}>
          <Glb url={A("banner")} position={[x, 0.4, 12.5]} scale={3} />
          <Glb url={A("banner")} position={[x, 0.4, 19.5]} rotationY={Math.PI} scale={3} />
        </group>
      ))}
      {/* banners marking the race-track corridor */}
      {[52, 64, 76].map((z) => (
        <group key={z}>
          <Glb url={A("banner")} position={[-12.5, 0, z]} rotationY={Math.PI / 2} scale={3} />
          <Glb url={A("banner")} position={[-2.5, 0, z]} rotationY={-Math.PI / 2} scale={3} />
        </group>
      ))}

      {/* trophy by the finish line */}
      <Glb url={A("trophy")} position={[30, 0, 123.7]} rotationY={-Math.PI / 2} scale={3} collider="hull" />

      {/* playground (beside the south road, on the way to contact) */}
      <Glb url="/models/racing/decoration-tents.glb" position={[-92, 0, 34]} rotationY={Math.PI / 3} scale={0.9} collider="trimesh" />
      <BlockStack position={[-40, 0, -44]} />
      <BowlingPins position={[-50, 0, -52]} />
      <Ramp position={[-38, 0, -56]} rotationY={Math.PI / 4} />
    </>
  );
}
