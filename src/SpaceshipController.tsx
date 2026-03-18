import { useRef, useEffect } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { Spaceship } from "./Spaceship";
import gsap from "gsap";

export function SpaceshipController({
  planeRef,
}: {
  planeRef: React.RefObject<THREE.Mesh | null>;
}) {
  const { camera, mouse, gl } = useThree();
  const spaceshipRef = useRef<THREE.Group>(null);
  const lastY = useRef(0);

  const setY = useRef<ReturnType<typeof gsap.quickSetter>>(null);
  const setTilt = useRef<ReturnType<typeof gsap.quickSetter>>(null);

  const rolling = useRef(false);
  const cumulativeRoll = useRef(0);

  useEffect(() => {
    const handleClick = () => {
      if (!spaceshipRef.current || rolling.current) return;

      rolling.current = true;
      cumulativeRoll.current += Math.PI * 2;

      gsap.to(spaceshipRef.current.rotation, {
        x: cumulativeRoll.current,
        duration: 1,
        ease: "power2.inOut",
        onComplete: () => {
          rolling.current = false;
        },
      });
    };

    gl.domElement.addEventListener("click", handleClick);
    return () => {
      gl.domElement.removeEventListener("click", handleClick);
    };
  }, [gl]);

  useFrame(() => {
    if (!planeRef?.current || !spaceshipRef.current) return;

    if (!setY.current || !setTilt.current) {
      setY.current = gsap.quickSetter(spaceshipRef.current.position, "y");
      setTilt.current = gsap.quickSetter(spaceshipRef.current.rotation, "z");
    }

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObject(planeRef.current);

    if (intersects.length > 0) {
      const targetY = intersects[0].point.y;

      const currentY = spaceshipRef.current.position.y;
      const newY = THREE.MathUtils.lerp(currentY, targetY, 0.1);
      setY.current!(newY);

      const deltaY = targetY - lastY.current;
      const maxTilt = 0.4;
      const tilt = THREE.MathUtils.clamp(deltaY * 1.5, -maxTilt, maxTilt);
      const currentTilt = spaceshipRef.current.rotation.z;
      const newTilt = THREE.MathUtils.lerp(currentTilt, -tilt, 0.1);
      setTilt.current!(newTilt);

      lastY.current = targetY;
    }
  });

  return (
    <group ref={spaceshipRef}>
      <Spaceship />
    </group>
  );
}
