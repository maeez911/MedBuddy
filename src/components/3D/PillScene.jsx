import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float } from '@react-three/drei';
import Capsule from './Capsule';
import ParticleSystem from './ParticleSystem';

function SceneContent({ mouse }) {
  const group = useRef();

  useFrame(() => {
    if (group.current) {
      const targetRotationX = (mouse.current.y * 5 * Math.PI) / 180;
      const targetRotationY = (mouse.current.x * 5 * Math.PI) / 180;
      group.current.rotation.x += (targetRotationX - group.current.rotation.x) * 0.1;
      group.current.rotation.y += (targetRotationY - group.current.rotation.y) * 0.1;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.2} floatIntensity={1}>
      <group ref={group} rotation={[0, 0, -Math.PI / 4]} scale={0.55}>
        <Capsule />
        <ParticleSystem mouse={mouse} />
      </group>
    </Float>
  );
}

export default function PillScene() {
  const mouse = useRef({ x: 0, y: 0 });

  const handlePointerMove = (e) => {
    const { innerWidth, innerHeight } = window;
    mouse.current.x = (e.clientX / innerWidth) * 2 - 1;
    mouse.current.y = -(e.clientY / innerHeight) * 2 + 1;
  };

  return (
    <div className="absolute inset-0 w-full h-full" onPointerMove={handlePointerMove}>
      <Canvas camera={{ position: [0, 0, 10], fov: 45 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[-5, 5, 5]} intensity={1} color="#ffffff" />
        <pointLight position={[0, 0, 2]} intensity={2} color="#A8BFFF" distance={10} />
        
        <SceneContent mouse={mouse} />
        
        <Environment preset="city" />
      </Canvas>
    </div>
  );
}
