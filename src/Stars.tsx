import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";

const STAR_COUNT = 350;
const COLORS = ["#fcaa67", "#C75D59", "#ffffc7", "#8CC5C6", "#A5898C"];

type Star = {
  pos: THREE.Vector3;
  len: number;
  speed: number;
  color: THREE.Color;
};

export function Stars() {
  const texture = useTexture("textures/star.png");

  const meshRef = useRef<THREE.InstancedMesh>(null);
  const starsRef = useRef<Star[]>(generateStars());

  const dummy = useRef(new THREE.Object3D()).current;

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    const stars = starsRef.current;

    if (!mesh) return;

    for (let i = 0; i < stars.length; i++) {
      const star = stars[i];

      star.pos.x += star.speed * delta;

      if (star.pos.x > 40) {
        resetStar(star);
        star.pos.x = -45;
      }

      dummy.position.copy(star.pos);
      dummy.scale.set(star.len, 1, 1);
      dummy.updateMatrix();

      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, star.color);
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, STAR_COUNT]}>
      <planeGeometry args={[1, 0.05]} />
      <meshBasicMaterial
        alphaMap={texture}
        transparent
        side={THREE.DoubleSide}
      />
    </instancedMesh>
  );
}

function resetStar(star: Star) {
  star.pos.set(
    THREE.MathUtils.randFloat(-45, 40),
    THREE.MathUtils.randFloat(-10, 5),
    THREE.MathUtils.randFloat(-45, 30),
  );

  star.len = THREE.MathUtils.randFloat(1.5, 15);
  star.speed = THREE.MathUtils.randFloat(20, 42);

  star.color
    .set(COLORS[Math.floor(Math.random() * COLORS.length)])
    .convertSRGBToLinear()
    .multiplyScalar(1.3);
}

function generateStars(): Star[] {
  const stars: Star[] = [];

  for (let i = 0; i < STAR_COUNT; i++) {
    const star: Star = {
      pos: new THREE.Vector3(),
      len: 0,
      speed: 0,
      color: new THREE.Color(),
    };

    resetStar(star);
    stars.push(star);
  }

  return stars;
}
