import { useRef } from "react";
import * as THREE from "three";
import {
  CubeCamera,
  Environment,
  OrbitControls,
  PerspectiveCamera,
} from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { SpaceshipController } from "./SpaceshipController";
import { Stars } from "./Stars";
import {
  Bloom,
  ChromaticAberration,
  EffectComposer,
} from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";

function App() {
  const planeRef = useRef<THREE.Mesh>(null);

  return (
    <Canvas shadows>
      <color attach="background" args={["#0c0e18"]} />

      <PerspectiveCamera makeDefault position={[-5, 6, 10]} fov={25} />

      <OrbitControls enableDamping target={[0, 0, 0]} />

      <directionalLight
        position={[0, 10, 0]}
        intensity={1.8}
        castShadow
        shadow-bias={-0.0001}
      />

      <ambientLight intensity={0.2} />

      <CubeCamera resolution={256} frames={Infinity}>
        {(texture) => (
          <>
            <Environment map={texture} environmentIntensity={4} />
            <SpaceshipController planeRef={planeRef} />
          </>
        )}
      </CubeCamera>

      <Stars />

      <mesh renderOrder={2} ref={planeRef} visible={false}>
        <planeGeometry args={[20, 20]} />
        <meshBasicMaterial color={[1, 0, 1]} transparent opacity={0.25} />
      </mesh>

      <EffectComposer>
        <Bloom luminanceThreshold={0} luminanceSmoothing={0.8} intensity={5} />
        <ChromaticAberration
          blendFunction={BlendFunction.NORMAL}
          offset={[0.0005, 0.0008]}
        />
      </EffectComposer>
    </Canvas>
  );
}

export default App;
