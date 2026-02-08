import React, { useEffect, useRef } from 'react';
import * as THREE_SDK from 'three';

const THREE = THREE_SDK;

const Scene3D: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    const scene = new THREE.Scene();
    // Verification: Scene background set to null to enable transparency for the background image.
    scene.background = null; 

    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setClearColor(0x000000, 0); // Completely transparent
    mountRef.current.appendChild(renderer.domElement);

    // Particle system for golden sparkles
    const particleCount = 400;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
      sizes[i] = Math.random();
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const material = new THREE.PointsMaterial({
      color: 0xffdf00,
      size: 0.04,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      map: new THREE.TextureLoader().load('https://threejs.org/examples/textures/sprites/circle.png'),
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    // Ambient Golden Glow
    const light1 = new THREE.PointLight(0xb8860b, 2, 100);
    light1.position.set(2, 2, 2);
    scene.add(light1);

    const light2 = new THREE.PointLight(0xffdf00, 1, 50);
    light2.position.set(-5, -3, 0);
    scene.add(light2);

    let frameId: number;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      
      points.rotation.y += 0.001;
      points.rotation.x += 0.0005;

      // Pulse opacity
      const time = Date.now() * 0.001;
      material.opacity = 0.4 + Math.sin(time * 0.5) * 0.2;

      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      mountRef.current?.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} className="absolute inset-0 z-[1] pointer-events-none" />;
};

export default Scene3D;