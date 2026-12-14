'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { getIllustrationConfig } from '@/data/illustrationMeta';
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
 * Clean cel-shaded 2D SVG character matching the reference illustration style:
 * bright studio background (#dcebf3 / #c8dde9), green t-shirt, navy shorts,
 * skin tone, dark hair, crisp outlines, realistic props, and motion arrows.
 */
function Human2DIllustration({ exerciseKey }: { exerciseKey: ExerciseKey }) {
  const { poseGroup } = getIllustrationConfig(exerciseKey);

  return (
    <div className="relative flex h-[230px] w-full items-center justify-center bg-[#dcebf3]">
      <style jsx>{`
        @keyframes bobVertical {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(14px); }
        }
        @keyframes pushupTilt {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(10px) rotate(3deg); }
        }
        @keyframes rowPull {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-12px); }
        }
        @keyframes climberKneeA {
          0%, 100% { transform: translateX(0px); }
          50% { transform: translateX(22px); }
        }
        @keyframes climberKneeB {
          0%, 100% { transform: translateX(22px); }
          50% { transform: translateX(0px); }
        }
        @keyframes arrowPulse {
          0%, 100% { opacity: 0.65; transform: translateY(0px); }
          50% { opacity: 1; transform: translateY(4px); }
        }
        .anim-bob { animation: bobVertical 2.2s ease-in-out infinite; }
        .anim-push { transform-origin: 68px 168px; animation: pushupTilt 2.2s ease-in-out infinite; }
        .anim-row { animation: rowPull 2.2s ease-in-out infinite; }
        .anim-knee-a { animation: climberKneeA 1s ease-in-out infinite; }
        .anim-knee-b { animation: climberKneeB 1s ease-in-out infinite; }
        .anim-arrow { animation: arrowPulse 1.8s ease-in-out infinite; }
      `}</style>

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
        {/* Soft Ground Shadow */}
        <ellipse cx="176" cy="182" rx="92" ry="16" fill="#9fb8c7" opacity="0.55" />

        {/* PUSH-UPS / INCLINE / DECLINE / PLANCHE LEAN / PLANK */}
        {(poseGroup === 'push_up' ||
          poseGroup === 'incline_push_up' ||
          poseGroup === 'decline_push_up' ||
          poseGroup === 'planche_lean' ||
          poseGroup === 'plank') && (
          <g>
            {/* Prop: Bench/Chair for Incline or Decline */}
            {poseGroup === 'incline_push_up' && (
              <g>
                <rect x="232" y="122" width="66" height="12" rx="4" fill="#4f5661" stroke="#27323f" strokeWidth="2" />
                <line x1="242" y1="134" x2="236" y2="180" stroke="#c89d72" strokeWidth="5" strokeLinecap="round" />
                <line x1="288" y1="134" x2="294" y2="180" stroke="#c89d72" strokeWidth="5" strokeLinecap="round" />
              </g>
            )}
            {poseGroup === 'decline_push_up' && (
              <g>
                <rect x="50" y="128" width="58" height="12" rx="4" fill="#4f5661" stroke="#27323f" strokeWidth="2" />
                <line x1="60" y1="140" x2="54" y2="180" stroke="#c89d72" strokeWidth="5" strokeLinecap="round" />
                <line x1="98" y1="140" x2="104" y2="180" stroke="#c89d72" strokeWidth="5" strokeLinecap="round" />
              </g>
            )}

            <g className={poseGroup === 'plank' || poseGroup === 'planche_lean' ? '' : 'anim-push'}>
              {/* Sneakers & Legs */}
              <path
                d={poseGroup === 'decline_push_up' ? 'M76 126 L132 134' : 'M68 170 L130 148'}
                stroke="#f5cba7"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <path
                d={poseGroup === 'decline_push_up' ? 'M76 126 L132 134' : 'M68 170 L130 148'}
                stroke="#27323f"
                strokeWidth="14"
                strokeLinecap="round"
                opacity="0.15"
              />
              {/* Navy Shorts */}
              <path
                d={
                  poseGroup === 'incline_push_up'
                    ? 'M118 144 L164 122'
                    : poseGroup === 'decline_push_up'
                    ? 'M122 132 L166 140'
                    : 'M122 150 L168 138'
                }
                stroke="#2d4e85"
                strokeWidth="22"
                strokeLinecap="round"
              />
              {/* Green T-Shirt Torso */}
              <path
                d={
                  poseGroup === 'incline_push_up'
                    ? 'M158 124 L224 94'
                    : poseGroup === 'decline_push_up'
                    ? 'M162 138 L232 146'
                    : 'M162 140 L232 126'
                }
                stroke="#59b259"
                strokeWidth="25"
                strokeLinecap="round"
              />
              {/* Arm */}
              <path
                d={
                  poseGroup === 'plank'
                    ? 'M228 130 L224 172 L248 172'
                    : poseGroup === 'incline_push_up'
                    ? 'M222 98 L244 122'
                    : 'M228 130 L236 174'
                }
                stroke="#f5cba7"
                strokeWidth="11"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Head & Hair */}
              <circle
                cx={poseGroup === 'incline_push_up' ? 242 : 254}
                cy={poseGroup === 'incline_push_up' ? 80 : poseGroup === 'decline_push_up' ? 140 : 118}
                r="15"
                fill="#f5cba7"
                stroke="#27323f"
                strokeWidth="2"
              />
              <path
                d={
                  poseGroup === 'incline_push_up'
                    ? 'M230 76 Q242 62 256 74'
                    : poseGroup === 'decline_push_up'
                    ? 'M242 134 Q254 122 268 134'
                    : 'M242 112 Q254 100 268 112'
                }
                stroke="#3b2f2f"
                strokeWidth="7"
                strokeLinecap="round"
              />
            </g>

            {/* Motion Arrow */}
            {poseGroup !== 'plank' && (
              <g className="anim-arrow">
                <line x1="296" y1="74" x2="296" y2="112" stroke="#27323f" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M290 80 L296 73 L302 80 M290 106 L296 113 L302 106" stroke="#27323f" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            )}
          </g>
        )}

        {/* SQUATS & BOX SQUATS & LUNGES */}
        {(poseGroup === 'squat' || poseGroup === 'box_squat' || poseGroup === 'lunge') && (
          <g>
            {/* Chair prop for Box Squat */}
            {poseGroup === 'box_squat' && (
              <g>
                <path d="M224 124 Q246 122 254 82" stroke="#4f5661" strokeWidth="10" strokeLinecap="round" />
                <rect x="196" y="122" width="48" height="10" rx="4" fill="#4f5661" stroke="#27323f" strokeWidth="2" />
                <line x1="204" y1="132" x2="196" y2="180" stroke="#c89d72" strokeWidth="4.5" strokeLinecap="round" />
                <line x1="234" y1="132" x2="242" y2="180" stroke="#c89d72" strokeWidth="4.5" strokeLinecap="round" />
              </g>
            )}

            <g className="anim-bob">
              {/* Legs */}
              {poseGroup === 'lunge' ? (
                <>
                  <path d="M174 114 L212 126 L214 172" stroke="#f5cba7" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M174 114 L142 146 L124 172" stroke="#e5b892" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
                </>
              ) : (
                <path d="M168 112 L134 134 L148 172" stroke="#f5cba7" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
              )}
              {/* Sneakers */}
              <ellipse cx={poseGroup === 'lunge' ? 218 : 144} cy="176" rx="14" ry="7" fill="#2d4e85" stroke="#27323f" strokeWidth="2" />
              {poseGroup === 'lunge' && (
                <ellipse cx="122" cy="176" rx="14" ry="7" fill="#2d4e85" stroke="#27323f" strokeWidth="2" />
              )}
              {/* Navy Shorts */}
              <path d="M166 108 L152 124" stroke="#2d4e85" strokeWidth="24" strokeLinecap="round" />
              {/* Green T-Shirt */}
              <path d="M168 106 L160 66" stroke="#59b259" strokeWidth="26" strokeLinecap="round" />
              {/* Arm forward for balance */}
              <path d="M160 72 L124 82" stroke="#f5cba7" strokeWidth="10" strokeLinecap="round" />
              {/* Head & Hair */}
              <circle cx="158" cy="46" r="15" fill="#f5cba7" stroke="#27323f" strokeWidth="2" />
              <path d="M148 36 Q160 28 172 40" stroke="#3b2f2f" strokeWidth="7" strokeLinecap="round" />
            </g>

            {/* Vertical Arrow */}
            <g className="anim-arrow">
              <line x1="252" y1="54" x2="252" y2="96" stroke="#27323f" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M246 60 L252 53 L258 60 M246 90 L252 97 L258 90" stroke="#27323f" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        )}

        {/* TABLE ROW / TOWEL ROW / PULL-UP / FRONT LEVER */}
        {(poseGroup === 'table_row' ||
          poseGroup === 'towel_row' ||
          poseGroup === 'pull_up' ||
          poseGroup === 'front_lever') && (
          <g>
            {/* Table or Pull-up Bar Prop */}
            {poseGroup === 'table_row' ? (
              <g>
                <rect x="108" y="92" width="144" height="10" rx="4" fill="#4f5661" stroke="#27323f" strokeWidth="2" />
                <line x1="120" y1="102" x2="120" y2="180" stroke="#c89d72" strokeWidth="6" strokeLinecap="round" />
                <line x1="240" y1="102" x2="240" y2="180" stroke="#c89d72" strokeWidth="6" strokeLinecap="round" />
              </g>
            ) : (
              <line x1="110" y1="36" x2="250" y2="36" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
            )}

            <g className="anim-row">
              {poseGroup === 'pull_up' ? (
                <>
                  <path d="M180 120 L180 166" stroke="#f5cba7" strokeWidth="13" strokeLinecap="round" />
                  <path d="M180 116 L180 132" stroke="#2d4e85" strokeWidth="24" strokeLinecap="round" />
                  <path d="M180 76 L180 114" stroke="#59b259" strokeWidth="26" strokeLinecap="round" />
                  <path d="M164 78 L156 38 M196 78 L204 38" stroke="#f5cba7" strokeWidth="9" strokeLinecap="round" />
                  <circle cx="180" cy="56" r="14" fill="#f5cba7" stroke="#27323f" strokeWidth="2" />
                  <path d="M168 48 Q180 38 192 48" stroke="#3b2f2f" strokeWidth="6" strokeLinecap="round" />
                </>
              ) : (
                <>
                  <path d="M108 172 L152 152" stroke="#f5cba7" strokeWidth="12" strokeLinecap="round" />
                  <path d="M148 152 L176 142" stroke="#2d4e85" strokeWidth="22" strokeLinecap="round" />
                  <path d="M174 142 L222 126" stroke="#59b259" strokeWidth="24" strokeLinecap="round" />
                  <path d="M214 128 L206 98" stroke="#f5cba7" strokeWidth="10" strokeLinecap="round" />
                  <circle cx="238" cy="118" r="14" fill="#f5cba7" stroke="#27323f" strokeWidth="2" />
                  <path d="M228 108 Q240 100 250 112" stroke="#3b2f2f" strokeWidth="6" strokeLinecap="round" />
                </>
              )}
            </g>
          </g>
        )}

        {/* MOUNTAIN CLIMBER / FROG STAND / WALL HANDSTAND / HANDSTAND PUSH-UP / TUCK L-SIT / TUCK PLANCHE */}
        {(poseGroup === 'mountain_climber' ||
          poseGroup === 'frog_stand' ||
          poseGroup === 'wall_handstand' ||
          poseGroup === 'handstand_push_up' ||
          poseGroup === 'tuck_l_sit' ||
          poseGroup === 'tuck_planche') && (
          <g>
            {poseGroup === 'wall_handstand' || poseGroup === 'handstand_push_up' ? (
              <g className={poseGroup === 'handstand_push_up' ? 'anim-bob' : ''}>
                <rect x="234" y="24" width="14" height="156" fill="#9fb8c7" opacity="0.5" />
                <path d="M192 174 L192 132" stroke="#f5cba7" strokeWidth="11" strokeLinecap="round" />
                <path d="M192 130 L192 92" stroke="#59b259" strokeWidth="24" strokeLinecap="round" />
                <path d="M192 90 L192 72" stroke="#2d4e85" strokeWidth="22" strokeLinecap="round" />
                <path d="M192 70 L196 34" stroke="#f5cba7" strokeWidth="12" strokeLinecap="round" />
                <circle cx="192" cy="148" r="14" fill="#f5cba7" stroke="#27323f" strokeWidth="2" />
              </g>
            ) : poseGroup === 'tuck_l_sit' ? (
              <g>
                <path d="M164 134 L164 176" stroke="#f5cba7" strokeWidth="10" strokeLinecap="round" />
                <path d="M164 136 L196 122 L210 144" stroke="#f5cba7" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M164 134 L182 130" stroke="#2d4e85" strokeWidth="22" strokeLinecap="round" />
                <path d="M164 132 L158 94" stroke="#59b259" strokeWidth="24" strokeLinecap="round" />
                <circle cx="158" cy="74" r="14" fill="#f5cba7" stroke="#27323f" strokeWidth="2" />
                <path d="M148 64 Q160 56 170 66" stroke="#3b2f2f" strokeWidth="6" strokeLinecap="round" />
              </g>
            ) : (
              <g>
                {/* High plank / tuck base */}
                <path d="M222 126 L230 174" stroke="#f5cba7" strokeWidth="10" strokeLinecap="round" />
                <path d="M158 138 L224 122" stroke="#59b259" strokeWidth="24" strokeLinecap="round" />
                <path d="M128 146 L160 138" stroke="#2d4e85" strokeWidth="22" strokeLinecap="round" />
                <path d="M128 146 L166 146 L144 172" stroke="#f5cba7" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" className="anim-knee-a" />
                <path d="M128 146 L86 172" stroke="#e5b892" strokeWidth="11" strokeLinecap="round" className="anim-knee-b" />
                <circle cx="242" cy="112" r="14" fill="#f5cba7" stroke="#27323f" strokeWidth="2" />
                <path d="M232 104 Q244 94 256 106" stroke="#3b2f2f" strokeWidth="6" strokeLinecap="round" />
              </g>
            )}
          </g>
        )}
      </svg>
    </div>
  );
}

/**
 * 3D Three.js character styled with the same clean human palette
 * (bright #dcebf3 studio, green t-shirt, navy shorts, skin tone, hair).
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

    // Bright Studio Lighting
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

    // Clean Studio Floor
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(2.6, 48),
      new THREE.MeshStandardMaterial({ color: 0xc8dde9, roughness: 0.9, metalness: 0.0 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Human Character Materials (matching reference image)
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0x59b259, roughness: 0.7 });
    const shortsMat = new THREE.MeshStandardMaterial({ color: 0x2d4e85, roughness: 0.7 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf5cba7, roughness: 0.65 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x3b2f2f, roughness: 0.8 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0x2d4e85, roughness: 0.6 });
    const propMat = new THREE.MeshStandardMaterial({ color: 0x4f5661, roughness: 0.65 });

    // Props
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
      const wave = (Math.sin(t * 2.4) + 1) / 2;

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
      {/* Top Left Motion Label */}
      <div className="pointer-events-none absolute left-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-full bg-slate-900/80 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
        {viewMode === '3d' ? '3D • Geser 360°' : motionLabel}
      </div>

      {/* Top Right 2D / 3D Toggle */}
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
