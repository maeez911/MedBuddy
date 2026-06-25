import React from 'react';

export default function Capsule() {
  return (
    <group>
      {/* Top Half (Periwinkle Blue) */}
      <mesh position={[0, 1.55, 0]}>
        <cylinderGeometry args={[1.5, 1.5, 3, 32]} />
        <meshPhongMaterial color="#A8BFFF" shininess={80} specular={0xffffff} />
      </mesh>
      <mesh position={[0, 3.05, 0]}>
        <sphereGeometry args={[1.5, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhongMaterial color="#A8BFFF" shininess={80} specular={0xffffff} />
      </mesh>

      {/* Bottom Half (Clean Soft White / Non-Metallic) */}
      <mesh position={[0, -1.55, 0]}>
        <cylinderGeometry args={[1.5, 1.5, 3, 32]} />
        <meshPhongMaterial color="#F0F0F5" shininess={10} specular={0x222222} />
      </mesh>
      <mesh position={[0, -3.05, 0]} rotation={[Math.PI, 0, 0]}>
        <sphereGeometry args={[1.5, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhongMaterial color="#F0F0F5" shininess={10} specular={0x222222} />
      </mesh>
    </group>
  );
}
