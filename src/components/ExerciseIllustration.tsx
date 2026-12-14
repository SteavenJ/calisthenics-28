'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { getIllustrationConfig } from '@/data/illustrationMeta';
import { compute2DPose, Pose2D, repTempo } from '@/lib/animationPose';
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

/**
 * 60fps articulated 2D cel-shaded human illustration:
 * joints bend naturally via compute2DPose() + repTempo() with planted hands/feet.
 */
function Human2DIllustration({ exerciseKey }: { exerciseKey: ExerciseKey }) {
  const { poseGroup } = getIllustrationConfig(exerciseKey);
  const [pose, setPose] = useState<Pose2D>(() => compute2DPose(poseGroup, 0, 0));

  useEffect(() => {
    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = (now - start) / 1000;
      const p = repTempo(elapsed);
      setPose(compute2DPose(poseGroup, p, elapsed));
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [poseGroup]);

  const { ankle, knee, hip, shoulder, elbow, wrist, head, backAnkle, backKnee, shadowRx } = pose;
  const shadowCx = (ankle.x + shoulder.x) / 2;

  return (
    <div className="relative flex h-[230px] w-full items-center justify-center bg-[#dcebf3]">
      <svg
        viewBox="0 0 360 220"
        className="h-full w-full max-w-[380px]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label={exerciseKey}
      >
        {/* Studio Wall & Floor */}
        <rect x="0" y="0" width="360" height="148" fill="#dcebf3" />
        <rect x="0" y="148" width="360" height="72" fill="#c8dde9" />
        {/* Dynamic Ground Shadow */}
        <ellipse cx={shadowCx} cy="182" rx={shadowRx} ry="14" fill="#9fb8c7" opacity="0.55" />

        {/* Props */}
        {poseGroup === 'incline_push_up' && (
          <g>
            <rect x="218" y="122" width="66" height="12" rx="4" fill="#4f5661" stroke="#27323f" strokeWidth="2" />
            <line x1="228" y1="134" x2="222" y2="180" stroke="#c89d72" strokeWidth="5" strokeLinecap="round" />
            <line x1="274" y1="134" x2="280" y2="180" stroke="#c89d72" strokeWidth="5" strokeLinecap="round" />
          </g>
        )}
        {poseGroup === 'decline_push_up' && (
          <g>
            <rect x="52" y="128" width="58" height="12" rx="4" fill="#4f5661" stroke="#27323f" strokeWidth="2" />
            <line x1="62" y1="140" x2="56" y2="180" stroke="#c89d72" strokeWidth="5" strokeLinecap="round" />
            <line x1="100" y1="140" x2="106" y2="180" stroke="#c89d72" strokeWidth="5" strokeLinecap="round" />
          </g>
        )}
        {poseGroup === 'box_squat' && (
          <g>
            <path d="M212 124 Q234 122 242 82" stroke="#4f5661" strokeWidth="10" strokeLinecap="round" />
            <rect x="184" y="122" width="48" height="10" rx="4" fill="#4f5661" stroke="#27323f" strokeWidth="2" />
            <line x1="192" y1="132" x2="184" y2="180" stroke="#c89d72" strokeWidth="4.5" strokeLinecap="round" />
            <line x1="222" y1="132" x2="230" y2="180" stroke="#c89d72" strokeWidth="4.5" strokeLinecap="round" />
          </g>
        )}
        {poseGroup === 'table_row' && (
          <g>
            <rect x="118" y="92" width="144" height="10" rx="4" fill="#4f5661" stroke="#27323f" strokeWidth="2" />
            <line x1="130" y1="102" x2="130" y2="180" stroke="#c89d72" strokeWidth="6" strokeLinecap="round" />
            <line x1="250" y1="102" x2="250" y2="180" stroke="#c89d72" strokeWidth="6" strokeLinecap="round" />
          </g>
        )}
        {(poseGroup === 'pull_up' || poseGroup === 'front_lever') && (
          <line x1="110" y1="36" x2="250" y2="36" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
        )}
        {(poseGroup === 'wall_handstand' || poseGroup === 'handstand_push_up') && (
          <rect x="228" y="20" width="14" height="160" rx="3" fill="#9fb8c7" opacity="0.55" />
        )}

        {/* Back Leg (for Lunges & Mountain Climbers) */}
        {backAnkle && backKnee && (
          <g>
            <path
              d={`M ${hip.x} ${hip.y} L ${backKnee.x} ${backKnee.y} L ${backAnkle.x} ${backAnkle.y}`}
              stroke="#27323f"
              strokeWidth="15"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={`M ${hip.x} ${hip.y} L ${backKnee.x} ${backKnee.y} L ${backAnkle.x} ${backAnkle.y}`}
              stroke="#e5b892"
              strokeWidth="11.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <ellipse cx={backAnkle.x} cy={backAnkle.y + 3} rx="12" ry="6" fill="#233d6b" stroke="#27323f" strokeWidth="2" />
          </g>
        )}

        {/* Primary Leg (Outline + Skin + Shorts + Sneaker) */}
        <path
          d={`M ${hip.x} ${hip.y} L ${knee.x} ${knee.y} L ${ankle.x} ${ankle.y}`}
          stroke="#27323f"
          strokeWidth="16"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={`M ${hip.x} ${hip.y} L ${knee.x} ${knee.y} L ${ankle.x} ${ankle.y}`}
          stroke="#f5cba7"
          strokeWidth="12.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Shorts Thigh Segment */}
        <path
          d={`M ${hip.x} ${hip.y} L ${(hip.x + knee.x) / 2} ${(hip.y + knee.y) / 2}`}
          stroke="#27323f"
          strokeWidth="24"
          strokeLinecap="round"
        />
        <path
          d={`M ${hip.x} ${hip.y} L ${(hip.x + knee.x) / 2} ${(hip.y + knee.y) / 2}`}
          stroke="#2d4e85"
          strokeWidth="20"
          strokeLinecap="round"
        />
        {/* Sneaker */}
        <ellipse cx={ankle.x - 2} cy={ankle.y + 3} rx="13" ry="6.5" fill="#2d4e85" stroke="#27323f" strokeWidth="2" />

        {/* Torso (Outline + Green T-Shirt) */}
        <path
          d={`M ${hip.x} ${hip.y} L ${shoulder.x} ${shoulder.y}`}
          stroke="#27323f"
          strokeWidth="28"
          strokeLinecap="round"
        />
        <path
          d={`M ${hip.x} ${hip.y} L ${shoulder.x} ${shoulder.y}`}
          stroke="#59b259"
          strokeWidth="24"
          strokeLinecap="round"
        />

        {/* Head & Hair */}
        <circle cx={head.x} cy={head.y} r="14.5" fill="#f5cba7" stroke="#27323f" strokeWidth="2" />
        <path
          d={`M ${head.x - 11} ${head.y - 6} Q ${head.x} ${head.y - 18} ${head.x + 12} ${head.y - 6}`}
          stroke="#3b2f2f"
          strokeWidth="6.5"
          strokeLinecap="round"
        />

        {/* Articulated Arm (Shoulder -> Elbow -> Wrist) */}
        <path
          d={`M ${shoulder.x} ${shoulder.y} L ${elbow.x} ${elbow.y} L ${wrist.x} ${wrist.y}`}
          stroke="#27323f"
          strokeWidth="13.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={`M ${shoulder.x} ${shoulder.y} L ${elbow.x} ${elbow.y} L ${wrist.x} ${wrist.y}`}
          stroke="#f5cba7"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* T-Shirt Sleeve */}
        <path
          d={`M ${shoulder.x} ${shoulder.y} L ${(shoulder.x + elbow.x) / 2} ${(shoulder.y + elbow.y) / 2}`}
          stroke="#59b259"
          strokeWidth="13"
          strokeLinecap="round"
        />
        {/* Hand Anchor */}
        <circle cx={wrist.x} cy={wrist.y} r="4.5" fill="#f5cba7" stroke="#27323f" strokeWidth="1.5" />
      </svg>
    </div>
  );
}

/**
 * 3D Three.js character with natural calisthenics repTempo() timing
 * and clean cel-shaded palette matching the 2D guide.
 */
function Human3DIllustration({ exerciseKey }: { exerciseKey: ExerciseKey }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 420;
    const height = 230;

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xdcebf3);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
    camera.position.set(2.3, 1.45, 2.65);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.target.set(0, 0.55, 0);
    controls.update();

    const ambient = new THREE.AmbientLight(0xffffff, 1.15);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.4);
    keyLight.position.set(3, 5, 3);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(512, 512);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.7);
    fillLight.position.set(-3, 2, -2);
    scene.add(fillLight);

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(2.6, 48),
      new THREE.MeshStandardMaterial({ color: 0xc8dde9, roughness: 0.9, metalness: 0.0 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const shirtMat = new THREE.MeshStandardMaterial({ color: 0x59b259, roughness: 0.7 });
    const shortsMat = new THREE.MeshStandardMaterial({ color: 0x2d4e85, roughness: 0.7 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf5cba7, roughness: 0.65 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x3b2f2f, roughness: 0.8 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0x2d4e85, roughness: 0.6 });
    const propMat = new THREE.MeshStandardMaterial({ color: 0x4f5661, roughness: 0.65 });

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

    const root = new THREE.Group();
    scene.add(root);

    const pelvis = new THREE.Group();
    root.add(pelvis);
    pelvis.add(makeJoint(0.115, shortsMat));

    const spine = new THREE.Group();
    pelvis.add(spine);
    const torsoMesh = makeCapsule(0.36, 0.115, shirtMat);
    torsoMesh.position.y = 0.24;
    spine.add(torsoMesh);

    const head = makeJoint(0.12, skinMat);
    head.position.y = 0.58;
    spine.add(head);

    const hair = makeJoint(0.115, hairMat);
    hair.position.set(-0.02, 0.62, 0);
    spine.add(hair);

    const createLimb = (
      upperLen: number,
      lowerLen: number,
      rad: number,
      upperMat: THREE.Material,
      lowerMat: THREE.Material,
      tipMat: THREE.Material
    ) => {
      const hipOrShoulder = new THREE.Group();
      hipOrShoulder.add(makeJoint(rad * 1.05, upperMat));

      const upper = makeCapsule(upperLen, rad, upperMat);
      upper.position.y = -upperLen / 2;
      hipOrShoulder.add(upper);

      const midJoint = new THREE.Group();
      midJoint.position.y = -upperLen;
      hipOrShoulder.add(midJoint);

      midJoint.add(makeJoint(rad, lowerMat));
      const lower = makeCapsule(lowerLen, rad * 0.88, lowerMat);
      lower.position.y = -lowerLen / 2;
      midJoint.add(lower);

      const tip = makeJoint(rad * 1.05, tipMat);
      tip.position.y = -lowerLen;
      midJoint.add(tip);

      return { root: hipOrShoulder, mid: midJoint };
    };

    const leftArm = createLimb(0.24, 0.24, 0.048, skinMat, skinMat, skinMat);
    leftArm.root.position.set(0, 0.42, 0.16);
    spine.add(leftArm.root);

    const rightArm = createLimb(0.24, 0.24, 0.048, skinMat, skinMat, skinMat);
    rightArm.root.position.set(0, 0.42, -0.16);
    spine.add(rightArm.root);

    const leftLeg = createLimb(0.32, 0.32, 0.06, shortsMat, skinMat, shoeMat);
    leftLeg.root.position.set(0, -0.02, 0.1);
    pelvis.add(leftLeg.root);

    const rightLeg = createLimb(0.32, 0.32, 0.06, shortsMat, skinMat, shoeMat);
    rightLeg.root.position.set(0, -0.02, -0.1);
    pelvis.add(rightLeg.root);

    let frameId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const wave = repTempo(t);

      root.position.set(0, 0, 0);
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
        leftArm.root.rotation.z = 1.45 - wave * 0.4;
        rightArm.root.rotation.z = 1.45 - wave * 0.4;
        leftArm.mid.rotation.z = -(wave * 1.15);
        rightArm.mid.rotation.z = -(wave * 1.15);
      } else if (exerciseKey === 'plank') {
        pelvis.position.set(-0.2, 0.25 + Math.sin(t * 2) * 0.01, 0);
        pelvis.rotation.z = -1.5;
        leftArm.root.rotation.z = 1.5;
        rightArm.root.rotation.z = 1.5;
        leftArm.mid.rotation.z = -1.4;
        rightArm.mid.rotation.z = -1.4;
      } else if (exerciseKey === 'mountain_climbers') {
        const alt = Math.sin(t * 5.2);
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
        pelvis.position.set(-wave * 0.12, 0.72 - wave * 0.26, 0);
        spine.rotation.z = -wave * 0.32;
        leftLeg.root.rotation.z = wave * 1.25;
        rightLeg.root.rotation.z = wave * 1.25;
        leftLeg.mid.rotation.z = -wave * 1.65;
        rightLeg.mid.rotation.z = -wave * 1.65;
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
        pelvis.position.set(0, 0.72 - wave * 0.22, 0);
        spine.rotation.z = -0.08;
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

  if (webglError) {
    return (
      <div className="flex h-[230px] items-center justify-center bg-[#dcebf3] text-xs text-slate-700">
        WebGL tidak tersedia pada perangkat ini.
      </div>
    );
  }

  return <div ref={containerRef} className="h-[230px] w-full cursor-grab active:cursor-grabbing" />;
}

export function ExerciseIllustration({ exerciseKey, className = '' }: ExerciseIllustrationProps) {
  const [viewMode, setViewMode] = useState<'2d' | '3d'>('2d');
  const { motionLabel } = getIllustrationConfig(exerciseKey);

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-slate-700/80 bg-[#dcebf3] shadow-inner ${className}`}
    >
      <div className="pointer-events-none absolute left-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-full bg-slate-900/80 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
        {viewMode === '3d' ? '3D • Geser 360°' : motionLabel}
      </div>

      <div className="absolute right-3 top-3 z-20 flex items-center gap-1 rounded-full bg-slate-900/85 p-0.5 backdrop-blur">
        <button
          type="button"
          onClick={() => setViewMode('2d')}
          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold transition ${
            viewMode === '2d' ? 'bg-emerald-400 text-slate-950' : 'text-slate-300 hover:text-white'
          }`}
        >
          2D
        </button>
        <button
          type="button"
          onClick={() => setViewMode('3d')}
          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold transition ${
            viewMode === '3d' ? 'bg-sky-400 text-slate-950' : 'text-slate-300 hover:text-white'
          }`}
        >
          3D
        </button>
      </div>

      {viewMode === '2d' ? (
        <Human2DIllustration exerciseKey={exerciseKey} />
      ) : (
        <Human3DIllustration exerciseKey={exerciseKey} />
      )}
    </div>
  );
}
