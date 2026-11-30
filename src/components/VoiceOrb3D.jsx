import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Reusable 3D WebGL audio-reactive orb & concentric frequency rings.
 * Connects Web Audio API AnalyserNode to the shared mic stream (or opens one)
 * while isListening is true, with a gentle breathing idle motion otherwise.
 */
export default function VoiceOrb3D({ isListening = false, mediaStream = null, size = 114, children }) {
  const mountRef = useRef(null);
  const listeningRef = useRef(isListening);

  useEffect(() => {
    listeningRef.current = isListening;
  }, [isListening]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    let rafId = 0;
    let disposed = false;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 4.4;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch {
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(size, size);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.pointerEvents = 'none';
    container.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);

    // Three concentric glowing rings in deep forest green & emerald tones
    const ringConfigs = [
      { radius: 1.15, tube: 0.036, color: 0x0d4a3e, opacity: 0.78, tiltX: 0.35, tiltY: 0.2 },
      { radius: 1.42, tube: 0.026, color: 0x10b981, opacity: 0.62, tiltX: -0.45, tiltY: 0.55 },
      { radius: 1.66, tube: 0.02, color: 0x6ee7b7, opacity: 0.42, tiltX: 0.65, tiltY: -0.35 },
    ];

    const rings = ringConfigs.map((cfg) => {
      const geometry = new THREE.TorusGeometry(cfg.radius, cfg.tube, 18, 96);
      const material = new THREE.MeshBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: cfg.opacity,
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.rotation.set(cfg.tiltX, cfg.tiltY, 0);
      group.add(mesh);
      return { mesh, geometry, material, baseOpacity: cfg.opacity };
    });

    // Morphing frequency particle halo around the microphone trigger
    const particleCount = 96;
    const basePositions = new Float32Array(particleCount * 3);
    const livePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2;
      const ringRadius = 1.28 + (i % 3) * 0.16;
      const zOffset = Math.sin(angle * 3) * 0.18;
      const x = Math.cos(angle) * ringRadius;
      const y = Math.sin(angle) * ringRadius;
      basePositions[i * 3] = x;
      basePositions[i * 3 + 1] = y;
      basePositions[i * 3 + 2] = zOffset;
      livePositions[i * 3] = x;
      livePositions[i * 3 + 1] = y;
      livePositions[i * 3 + 2] = zOffset;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(livePositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0x10b981,
      size: 0.08,
      transparent: true,
      opacity: 0.72,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    group.add(particles);

    const clock = new THREE.Clock();

    const animate = () => {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      const active = listeningRef.current;

      const audioState = container.__voiceAudio;
      let avgVolume = 0;
      let bassEnergy = 0;
      let trebleEnergy = 0;

      if (active && audioState?.analyser && audioState?.dataArray) {
        audioState.analyser.getByteFrequencyData(audioState.dataArray);
        const data = audioState.dataArray;
        const len = data.length;
        let sum = 0;
        let bassSum = 0;
        let trebleSum = 0;
        for (let i = 0; i < len; i++) {
          const val = data[i] / 255;
          sum += val;
          if (i < len * 0.25) bassSum += val;
          else if (i > len * 0.5) trebleSum += val;
        }
        avgVolume = sum / len;
        bassEnergy = bassSum / Math.max(1, Math.floor(len * 0.25));
        trebleEnergy = trebleSum / Math.max(1, Math.floor(len * 0.5));
      } else if (active) {
        avgVolume = 0.24 + 0.14 * Math.sin(elapsed * 7.5);
        bassEnergy = 0.28 + 0.16 * Math.cos(elapsed * 5.2);
        trebleEnergy = 0.2 + 0.14 * Math.sin(elapsed * 9.1);
      }

      const breathe = 1 + Math.sin(elapsed * 2.1) * 0.04;

      rings.forEach((ring, idx) => {
        const speed = active ? 0.9 + idx * 0.45 : 0.22 + idx * 0.1;
        ring.mesh.rotation.z += 0.008 * speed;
        ring.mesh.rotation.x += Math.sin(elapsed * (0.7 + idx * 0.3)) * (active ? 0.006 : 0.0018);

        const audioScale = active
          ? 1 + bassEnergy * (0.22 + idx * 0.08) + Math.sin(elapsed * 6 + idx) * 0.05
          : breathe;
        ring.mesh.scale.setScalar(audioScale);
        ring.material.opacity = active
          ? Math.min(0.95, ring.baseOpacity + avgVolume * 0.45)
          : ring.baseOpacity * (0.78 + 0.22 * Math.sin(elapsed * 2 + idx));
      });

      const posAttr = particleGeo.getAttribute('position');
      const dataArr = audioState?.dataArray;
      for (let i = 0; i < particleCount; i++) {
        const bx = basePositions[i * 3];
        const by = basePositions[i * 3 + 1];
        const bz = basePositions[i * 3 + 2];
        let bin = 0;
        if (active && dataArr) {
          bin = dataArr[i % dataArr.length] / 255;
        } else if (active) {
          bin = 0.2 + 0.18 * Math.sin(elapsed * 8 + i * 0.35);
        }
        const radialBoost = active
          ? 1 + bin * 0.38 + trebleEnergy * 0.18
          : breathe;
        posAttr.setXYZ(
          i,
          bx * radialBoost,
          by * radialBoost,
          bz + Math.sin(elapsed * (active ? 5 : 1.6) + i * 0.4) * (active ? 0.14 : 0.04)
        );
      }
      posAttr.needsUpdate = true;
      particles.rotation.z -= active ? 0.012 : 0.003;
      particleMat.opacity = active ? 0.9 : 0.5;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      rings.forEach((r) => {
        r.geometry.dispose();
        r.material.dispose();
      });
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [size]);

  // Attach Web Audio API AnalyserNode cleanly without stealing or fighting mic lock
  useEffect(() => {
    const container = mountRef.current;
    if (!container || !isListening) return undefined;

    let cancelled = false;
    let ownedStream = null;
    let audioCtx = null;

    const connectMic = async () => {
      try {
        let activeStream = mediaStream;
        if (!activeStream) {
          if (!navigator?.mediaDevices?.getUserMedia) return;
          ownedStream = await navigator.mediaDevices.getUserMedia({ audio: true });
          activeStream = ownedStream;
        }
        if (cancelled || !activeStream) {
          ownedStream?.getTracks().forEach((t) => t.stop());
          return;
        }
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        audioCtx = new AudioCtx();
        const source = audioCtx.createMediaStreamSource(activeStream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 128;
        analyser.smoothingTimeConstant = 0.78;
        source.connect(analyser);

        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        container.__voiceAudio = { analyser, dataArray, source };
      } catch {
        // Fallback gentle active pulse if audio analyser is unavailable
      }
    };

    connectMic();

    return () => {
      cancelled = true;
      if (container) {
        container.__voiceAudio = null;
      }
      ownedStream?.getTracks().forEach((t) => t.stop());
      if (audioCtx && audioCtx.state !== 'closed') {
        audioCtx.close().catch(() => {});
      }
    };
  }, [isListening, mediaStream]);

  return (
    <div
      style={{
        position: 'relative',
        width: `${size}px`,
        height: `${size}px`,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <div
        ref={mountRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />
      <div style={{ position: 'relative', zIndex: 2, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
        {children}
      </div>
    </div>
  );
}
