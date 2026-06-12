import { Canvas } from "@react-three/fiber";
import { Experience } from "./components/Experience";
import { Overlay } from "./components/Overlay";
import { TouchControls } from "./components/TouchControls";
import { useKeyboard } from "./hooks/useKeyboard";
import { useGame } from "./store";

export default function App() {
  useKeyboard();
  const started = useGame((s) => s.started);

  return (
    <>
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [0, 6, -12], fov: 50, near: 0.1, far: 250 }}
        style={{ filter: started ? "none" : "blur(6px)" }}
      >
        <Experience />
      </Canvas>
      <Overlay />
      <TouchControls />
    </>
  );
}
