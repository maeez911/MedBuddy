import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import * as BufferGeometryUtils from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const P_COUNT = 150;

// Create a small branching chemical structure (benzene-like ring + chain)
const createMoleculeGeo = () => {
  const geometries = [];
  const radius = 1;
  const nodes = 6;
  const sphereGeo = new THREE.SphereGeometry(0.18, 16, 16);
  
  for (let i = 0; i < nodes; i++) {
    const angle = (i / nodes) * Math.PI * 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    
    // Node
    const node = sphereGeo.clone();
    node.translate(x, y, 0);
    geometries.push(node);
    
    // Bond to next node in ring
    const nextAngle = ((i+1)%nodes / nodes) * Math.PI * 2;
    const nx = Math.cos(nextAngle) * radius;
    const ny = Math.sin(nextAngle) * radius;
    const mx = (x + nx) / 2;
    const my = (y + ny) / 2;
    
    const vec = new THREE.Vector3(nx-x, ny-y, 0);
    const bond = new THREE.CylinderGeometry(0.04, 0.04, vec.length(), 8);
    const up = new THREE.Vector3(0,1,0);
    bond.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, vec.clone().normalize()));
    bond.translate(mx, my, 0);
    geometries.push(bond);
  }

  // Branch
  const branchDir = new THREE.Vector3(1, 0, 0);
  const mx2 = radius + 0.5;
  const bond2 = new THREE.CylinderGeometry(0.04, 0.04, 1, 8);
  const up = new THREE.Vector3(0,1,0);
  bond2.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, branchDir));
  bond2.translate(mx2, 0, 0);
  geometries.push(bond2);

  const node2 = sphereGeo.clone();
  node2.translate(radius + 1, 0, 0);
  geometries.push(node2);

  return BufferGeometryUtils.mergeGeometries(geometries);
};

export default function ParticleSystem({ mouse }) {
  const meshBubble = useRef();
  const meshMolecule = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const moleculeGeo = useMemo(() => createMoleculeGeo(), []);
  
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < P_COUNT; i++) {
      const isBubble = Math.random() > 0.6; // 40% bubbles, 60% molecules
      temp.push({
        isBubble,
        t: Math.random() * 100,
        speed: 0.01 + Math.random() / 200,
        xFactor: (-0.5 + Math.random()) * 2,
        yFactor: (-0.5 + Math.random()) * 2,
        zFactor: (-0.5 + Math.random()) * 2,
        baseX: (Math.random() - 0.5) * 0.8, // Tighter cluster at 0,0,0
        baseY: (Math.random() - 0.5) * 0.4,
        baseZ: (Math.random() - 0.5) * 0.8,
        maxScale: isBubble ? 0.3 + Math.random() * 0.4 : 0.15 + Math.random() * 0.1,
        velocity: new THREE.Vector3(
          (Math.random() - 0.5) * 0.015, 
          0.02 + Math.random() * 0.03, // Base upward velocity
          (Math.random() - 0.5) * 0.015
        )
      });
    }
    return temp;
  }, []);

  useFrame(() => {
    particles.forEach((particle, i) => {
      let { t, speed, xFactor, yFactor, zFactor, maxScale } = particle;
      t = particle.t += speed;
      const s = Math.cos(t);

      // Repulsion from mouse
      const mouseVec = new THREE.Vector3(mouse.current.x * 5, mouse.current.y * 5, 0);
      const posVec = new THREE.Vector3(particle.baseX, particle.baseY, particle.baseZ);
      const dist = posVec.distanceTo(mouseVec);
      
      let repulsion = new THREE.Vector3(0,0,0);
      if (dist < 3) {
        repulsion = posVec.clone().sub(mouseVec).normalize().multiplyScalar((3 - dist) * 0.03);
      }

      particle.baseX += particle.velocity.x + repulsion.x;
      particle.baseY += particle.velocity.y + repulsion.y;
      particle.baseZ += particle.velocity.z + repulsion.z;
      
      // Gradually fade out by scaling down as they get higher
      const heightLimit = 8;
      const progress = Math.max(0, particle.baseY / heightLimit);
      const currentScale = maxScale * (1 - progress);

      // Reset if too high or scale is 0
      if (particle.baseY > heightLimit) {
        particle.baseX = (Math.random() - 0.5) * 0.8;
        particle.baseY = (Math.random() - 0.5) * 0.4;
        particle.baseZ = (Math.random() - 0.5) * 0.8;
      }

      dummy.position.set(
        particle.baseX + (xFactor * Math.cos(t)) * 0.2,
        particle.baseY + (yFactor * Math.sin(t)) * 0.2,
        particle.baseZ + (zFactor * Math.cos(t)) * 0.2
      );
      dummy.scale.setScalar(Math.max(0.001, currentScale));
      dummy.rotation.set(s * 2, t, s * 2);
      dummy.updateMatrix();

      if (particle.isBubble) {
        meshBubble.current.setMatrixAt(i, dummy.matrix);
      } else {
        meshMolecule.current.setMatrixAt(i, dummy.matrix);
      }
    });

    meshBubble.current.instanceMatrix.needsUpdate = true;
    meshMolecule.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      {/* Translucent Bubbles */}
      <instancedMesh ref={meshBubble} args={[null, null, P_COUNT]}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshPhysicalMaterial 
          transparent={true} 
          opacity={0.35}
          roughness={0}
          transmission={1}
          thickness={0.5}
          ior={1.2}
          color="#A8BFFF"
          clearcoat={1}
          emissive="#2A2A5A"
          emissiveIntensity={0.6}
        />
      </instancedMesh>

      {/* Wireframe Molecules */}
      <instancedMesh ref={meshMolecule} args={[moleculeGeo, null, P_COUNT]}>
        <meshPhysicalMaterial 
          color="#426690" 
          transparent={true} 
          opacity={0.8} 
          roughness={0.2}
          metalness={0.5}
          clearcoat={0.5}
        />
      </instancedMesh>
    </group>
  );
}
