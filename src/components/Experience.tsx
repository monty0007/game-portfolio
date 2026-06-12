import { Suspense } from "react";
import { Physics } from "@react-three/rapier";
import { Sky } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { Car } from "./Car";
import { Ground } from "./Ground";
import { City } from "./City";
import { RaceTrack } from "./RaceTrack";
import { World } from "./World";
import { Zones } from "./Zones";
import { Props } from "./Props";
import { THEME } from "../config";
import { useGame } from "../store";

function SceneProbe() {
  const scene = useThree((s) => s.scene);
  if (import.meta.env.DEV) {
    (window as unknown as Record<string, unknown>).__scene = scene;
  }
  return null;
}

export function Experience() {
  const vehicleId = useGame((s) => s.vehicleId);
  return (
    <>
      <SceneProbe />
      <fog attach="fog" args={[THEME.fog, 70, 260]} />
      <Sky sunPosition={[60, 90, 30]} turbidity={6} rayleigh={0.4} mieCoefficient={0.004} />

      <ambientLight intensity={0.65} color="#eaf2ff" />
      <directionalLight
        position={[60, 90, 30]}
        intensity={1.7}
        color="#ffeccc"
        castShadow
        shadow-mapSize={[4096, 4096]}
        shadow-camera-left={-120}
        shadow-camera-right={120}
        shadow-camera-top={140}
        shadow-camera-bottom={-120}
        shadow-camera-far={300}
        shadow-bias={-0.0003}
        shadow-normalBias={0.04}
      />
      <hemisphereLight args={["#cfe4ff", "#b8a37e", 0.55]} />

      <Suspense fallback={null}>
        <Physics timeStep={1 / 60}>
          <Ground />
          <City />
          <RaceTrack />
          <World />
          <Car key={vehicleId} />
          <Zones />
          <Props />
        </Physics>
      </Suspense>
    </>
  );
}
