'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { ExerciseKey } from '@/types/workout';

interface ExerciseIllustrationProps {
  exerciseKey: ExerciseKey;
  className?: string;
}

function makeCapsule(length: number, radius: number, material: THREE.Material) {
  const geo = new THREE.CapsuleGeometry(radius, length, 8, 16);
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  return mesh;
}

function makeJoint(radius: number, material: THREE.Material) {
  const geo = new THREE.SphereGeometry(radius, 16, 16);
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  return mesh;
}

export function ExerciseIllustration({ exerciseKey, className = '' }: ExerciseIllustrationProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 420;
    const height = 220;

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
    camera.position.set(2.35, 1.45, 2.65);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.target.set(0, 0.55, 0);
    controls.update();

    // Studio Lighting
    const ambient = new THREE.AmbientLight(0x94a3b8, 0.9);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
    keyLight.position.set(3, 5, 3);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(512, 512);
    scene.add(keyLight);

    const cyanRim = new THREE.PointLight(0x38bdf8, 2.2, 8);
    cyanRim.position.set(-2.2, 1.8, -1.5);
    scene.add(cyanRim);

    const emeraldFill = new THREE.PointLight(0x34d399, 1.5, 8);
    emeraldFill.position.set(2.2, 0.8, -1.8);
    scene.add(emeraldFill);

    // Studio Floor & Grid
    const floorGeo = new THREE.CircleGeometry(2.4, 48);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x090d16,
      roughness: 0.85,
      metalness: 0.1,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(4.2, 14, 0x38bdf8, 0x1e293b);
    grid.position.y = 0.002;
    (grid.material as THREE.Material).opacity = 0.3;
    (grid.material as THREE.Material).transparent = true;
    scene.add(grid);

    // Materials
    const torsoMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.25,
      roughness: 0.35,
      metalness: 0.2,
    });
    const limbMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.45,
      metalness: 0.25,
    });
    const jointMat = new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x10b981,
      emissiveIntensity: 0.35,
      roughness: 0.3,
      metalness: 0.4,
    });
    const propMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.6,
      metalness: 0.3,
    });

    // Optional Bench / Box / Bar Props
    if (
      exerciseKey === 'incline_push_ups' ||
      exerciseKey === 'decline_push_ups' ||
      exerciseKey === 'box_squats' ||
      exerciseKey === 'table_rows'
    ) {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(
          exerciseKey === 'table_rows' ? 1.15 : 0.65,
          exerciseKey === 'table_rows' ? 0.08 : 0.38,
          0.65
        ),
        propMat
      );
      box.position.set(
        exerciseKey === 'incline_push_ups'
          ? 0.58
          : exerciseKey === 'table_rows'
          ? 0.05
          : exerciseKey === 'box_squats'
          ? -0.28
          : -0.68,
        exerciseKey === 'table_rows' ? 0.72 : 0.19,
        0
      );
      box.castShadow = true;
      box.receiveShadow = true;
      scene.add(box);
    }

    if (exerciseKey === 'pull_ups' || exerciseKey === 'front_lever') {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.3, 16), propMat);
      bar.rotation.x = Math.PI / 2;
      bar.position.set(0, 1.48, 0);
      scene.add(bar);
    }

    // Articulated 3D Athlete Rig
    const root = new THREE.Group();
    scene.add(root);

    // Pelvis
    const pelvis = new THREE.Group();
    root.add(pelvis);
    const pelvisMesh = makeJoint(0.11, torsoMat);
    pelvis.add(pelvisMesh);

    // Spine / Torso
    const spine = new THREE.Group();
    pelvis.add(spine);
    const torsoMesh = makeCapsule(0.36, 0.11, torsoMat);
    torsoMesh.position.y = 0.24;
    spine.add(torsoMesh);

    // Head
    const head = makeJoint(0.115, torsoMat);
    head.position.y = 0.58;
    spine.add(head);

    // Helper to create 2-segment limb
    const createLimb = (
      upperLen: number,
      lowerLen: number,
      rad: number,
      mat: THREE.Material
    ) => {
      const hipOrShoulder = new THREE.Group();
      const joint1 = makeJoint(rad * 1.1, jointMat);
      hipOrShoulder.add(joint1);

      const upper = makeCapsule(upperLen, rad, mat);
      upper.position.y = -upperLen / 2;
      hipOrShoulder.add(upper);

      const midJoint = new THREE.Group();
      midJoint.position.y = -upperLen;
      hipOrShoulder.add(midJoint);

      const joint2 = makeJoint(rad * 1.05, jointMat);
      midJoint.add(joint2);

      const lower = makeCapsule(lowerLen, rad * 0.9, mat);
      lower.position.y = -lowerLen / 2;
      midJoint.add(lower);

      return { root: hipOrShoulder, mid: midJoint };
    };

    const leftArm = createLimb(0.24, 0.24, 0.048, limbMat);
    leftArm.root.position.set(0, 0.42, 0.16);
    spine.add(leftArm.root);

    const rightArm = createLimb(0.24, 0.24, 0.048, limbMat);
    rightArm.root.position.set(0, 0.42, -0.16);
    spine.add(rightArm.root);

    const leftLeg = createLimb(0.32, 0.32, 0.06, limbMat);
    leftLeg.root.position.set(0, -0.02, 0.1);
    pelvis.add(leftLeg.root);

    const rightLeg = createLimb(0.32, 0.32, 0.06, limbMat);
    rightLeg.root.position.set(0, -0.02, -0.1);
    pelvis.add(rightLeg.root);

    // Animation Loop
    let frameId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const wave = (Math.sin(t * 2.4) + 1) / 2; // 0..1 smooth cycle

      // Reset default rotations
      root.position.set(0, 0, 0);
      root.rotation.set(0, 0, 0);
      pelvis.position.set(0, 0.72, 0);
      pelvis.rotation.set(0, 0, 0);
      spine.rotation.set(0, 0, 0);
      leftArm.root.rotation.set(0, 0, 0);
      leftArm.mid.rotation.set(0, 0, 0);
      rightArm.root.rotation.set(0, 0, 0);
      rightArm.mid.rotation.set(0, 0, 0);
      leftLeg.root.rotation.set(0, 0, 0);
      leftLeg.mid.rotation.set(0, 0, 0);
      rightLeg.root.rotation.set(0, 0, 0);
      rightLeg.mid.rotation.set(0, 0, 0);

      if (
        exerciseKey === 'push_ups' ||
        exerciseKey === 'max_push_ups' ||
        exerciseKey === 'incline_push_ups' ||
        exerciseKey === 'decline_push_ups'
      ) {
        const basePitch =
          exerciseKey === 'incline_push_ups'
            ? -1.12
            : exerciseKey === 'decline_push_ups'
            ? -1.72
            : -1.42;
        const baseY =
          exerciseKey === 'incline_push_ups'
            ? 0.42
            : exerciseKey === 'decline_push_ups'
            ? 0.44
            : 0.24;

        pelvis.position.set(-0.22, baseY - wave * 0.1, 0);
        pelvis.rotation.z = basePitch - wave * 0.18;
        leftLeg.root.rotation.z = 0.05;
        rightLeg.root.rotation.z = 0.05;

        // Arms push down & extend
        const armAngle = 1.45 - wave * 0.4;
        const elbowBend = wave * 1.15;
        leftArm.root.rotation.z = armAngle;
        rightArm.root.rotation.z = armAngle;
        leftArm.mid.rotation.z = -elbowBend;
        rightArm.mid.rotation.z = -elbowBend;
      } else if (exerciseKey === 'plank') {
        pelvis.position.set(-0.2, 0.25 + Math.sin(t * 2) * 0.01, 0);
        pelvis.rotation.z = -1.5;
        leftArm.root.rotation.z = 1.5;
        rightArm.root.rotation.z = 1.5;
        leftArm.mid.rotation.z = -1.4;
        rightArm.mid.rotation.z = -1.4;
        jointMat.emissiveIntensity = 0.35 + wave * 0.45;
      } else if (exerciseKey === 'mountain_climbers') {
        const alt = Math.sin(t * 5.2); // fast alternating drive
        pelvis.position.set(-0.2, 0.34, 0);
        pelvis.rotation.z = -1.25;
        leftArm.root.rotation.z = 1.25;
        rightArm.root.rotation.z = 1.25;

        const driveL = Math.max(0, alt);
        const driveR = Math.max(0, -alt);
        leftLeg.root.rotation.z = driveL * 1.15;
        leftLeg.mid.rotation.z = -driveL * 1.35;
        rightLeg.root.rotation.z = driveR * 1.15;
        rightLeg.mid.rotation.z = -driveR * 1.35;
      } else if (exerciseKey === 'squats' || exerciseKey === 'box_squats') {
        const drop = wave * 0.26;
        pelvis.position.set(-wave * 0.12, 0.72 - drop, 0);
        spine.rotation.z = -wave * 0.32;

        leftLeg.root.rotation.z = wave * 1.25;
        rightLeg.root.rotation.z = wave * 1.25;
        leftLeg.mid.rotation.z = -wave * 1.65;
        rightLeg.mid.rotation.z = -wave * 1.65;

        // Arms forward for balance
        leftArm.root.rotation.z = 0.25 + wave * 1.1;
        rightArm.root.rotation.z = 0.25 + wave * 1.1;
      } else if (exerciseKey === 'table_rows' || exerciseKey === 'towel_rows') {
        pelvis.position.set(0, 0.28 + wave * 0.18, 0);
        pelvis.rotation.z = exerciseKey === 'towel_rows' ? 0.45 - wave * 0.2 : 1.35 - wave * 0.22;
        leftArm.root.rotation.z = 1.45 - wave * 0.6;
        rightArm.root.rotation.z = 1.45 - wave * 0.6;
        leftArm.mid.rotation.z = wave * 1.25;
        rightArm.mid.rotation.z = wave * 1.25;
      } else if (exerciseKey === 'planche_lean' || exerciseKey === 'tuck_planche') {
        pelvis.position.set(-0.15, exerciseKey === 'tuck_planche' ? 0.42 : 0.28, 0);
        pelvis.rotation.z = -1.45;
        leftArm.root.rotation.z = 1.65;
        rightArm.root.rotation.z = 1.65;
        if (exerciseKey === 'tuck_planche') {
          leftLeg.root.rotation.z = 1.5;
          rightLeg.root.rotation.z = 1.5;
          leftLeg.mid.rotation.z = -1.8;
          rightLeg.mid.rotation.z = -1.8;
        }
        jointMat.emissiveIntensity = 0.4 + wave * 0.45;
      } else if (exerciseKey === 'frog_stand') {
        pelvis.position.set(-0.1, 0.42, 0);
        pelvis.rotation.z = -1.15;
        leftArm.root.rotation.z = 1.35;
        rightArm.root.rotation.z = 1.35;
        leftArm.mid.rotation.z = -0.6;
        rightArm.mid.rotation.z = -0.6;
        leftLeg.root.rotation.z = 1.3;
        rightLeg.root.rotation.z = 1.3;
        leftLeg.mid.rotation.z = -1.7;
        rightLeg.mid.rotation.z = -1.7;
      } else if (exerciseKey === 'wall_handstand' || exerciseKey === 'handstand_push_ups') {
        const dip = exerciseKey === 'handstand_push_ups' ? wave * 0.18 : 0;
        pelvis.position.set(0, 0.96 - dip, 0);
        pelvis.rotation.z = Math.PI;
        leftArm.root.rotation.z = 0.08;
        rightArm.root.rotation.z = 0.08;
        if (exerciseKey === 'handstand_push_ups') {
          leftArm.mid.rotation.z = -wave * 1.2;
          rightArm.mid.rotation.z = -wave * 1.2;
        }
      } else if (exerciseKey === 'tuck_l_sit') {
        pelvis.position.set(0, 0.28, 0);
        leftArm.root.rotation.z = 0.12;
        rightArm.root.rotation.z = 0.12;
        leftLeg.root.rotation.z = 1.55;
        rightLeg.root.rotation.z = 1.55;
        leftLeg.mid.rotation.z = -1.45;
        rightLeg.mid.rotation.z = -1.45;
        jointMat.emissiveIntensity = 0.4 + wave * 0.4;
      } else if (exerciseKey === 'pull_ups' || exerciseKey === 'front_lever') {
        if (exerciseKey === 'pull_ups') {
          pelvis.position.set(0, 0.56 + wave * 0.28, 0);
          leftArm.root.rotation.z = Math.PI - 0.15;
          rightArm.root.rotation.z = Math.PI - 0.15;
          leftArm.mid.rotation.z = wave * 1.45;
          rightArm.mid.rotation.z = wave * 1.45;
        } else {
          pelvis.position.set(0, 0.92, 0);
          pelvis.rotation.z = 1.55;
          leftArm.root.rotation.z = 1.55;
          rightArm.root.rotation.z = 1.55;
          leftLeg.root.rotation.z = 1.3;
          rightLeg.root.rotation.z = 1.3;
          leftLeg.mid.rotation.z = -1.6;
          rightLeg.mid.rotation.z = -1.6;
        }
      } else if (exerciseKey === 'lunges') {
        const drop = wave * 0.22;
        pelvis.position.set(0, 0.72 - drop, 0);
        spine.rotation.z = -0.08;

        // Front leg forward, back leg behind
        leftLeg.root.rotation.z = 0.55 + wave * 0.65;
        leftLeg.mid.rotation.z = -(0.55 + wave * 0.95);
        rightLeg.root.rotation.z = -(0.45 + wave * 0.45);
        rightLeg.mid.rotation.z = -(0.35 + wave * 1.1);

        leftArm.root.rotation.z = 0.2;
        rightArm.root.rotation.z = -0.2;
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      const newW = container.clientWidth || 420;
      camera.aspect = newW / height;
      camera.updateProjectionMatrix();
      renderer.setSize(newW, height);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      renderer.dispose();
    };
  }, [exerciseKey]);

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-slate-800/90 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950 shadow-inner ${className}`}
    >
      <div className="pointer-events-none absolute left-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-full border border-sky-500/30 bg-slate-900/80 px-2.5 py-1 text-[10px] font-semibold text-sky-300 backdrop-blur">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
        3D Interactive • Geser untuk putar 360°
      </div>

      {webglError ? (
        <div className="flex h-[220px] items-center justify-center text-xs text-slate-400">
          WebGL tidak tersedia pada perangkat ini.
        </div>
      ) : (
        <div ref={containerRef} className="h-[220px] w-full cursor-grab active:cursor-grabbing" />
      )}
    </div>
  );
}
