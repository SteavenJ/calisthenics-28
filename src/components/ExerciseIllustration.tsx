'use client';

import React, { useEffect, useState } from 'react';
import { getIllustrationConfig } from '@/data/illustrationMeta';
import { compute2DPose, Pose2D, repTempo } from '@/lib/animationPose';
import { ExerciseKey } from '@/types/workout';

interface ExerciseIllustrationProps {
  exerciseKey: ExerciseKey;
  className?: string;
}

/**
 * 60fps articulated 2D cel-shaded human illustration:
 * joints bend naturally via compute2DPose() + repTempo() with planted hands/feet.
 */
export function ExerciseIllustration({ exerciseKey, className = '' }: ExerciseIllustrationProps) {
  const { poseGroup, motionLabel } = getIllustrationConfig(exerciseKey);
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
    <div
      className={`relative overflow-hidden rounded-2xl border border-slate-700/80 bg-[#dcebf3] shadow-inner ${className}`}
    >
      <div className="pointer-events-none absolute left-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-full bg-slate-900/80 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
        {motionLabel}
      </div>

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
          <path
            d={`M ${shoulder.x} ${shoulder.y} L ${(shoulder.x + elbow.x) / 2} ${(shoulder.y + elbow.y) / 2}`}
            stroke="#59b259"
            strokeWidth="13"
            strokeLinecap="round"
          />
          <circle cx={wrist.x} cy={wrist.y} r="4.5" fill="#f5cba7" stroke="#27323f" strokeWidth="1.5" />
        </svg>
      </div>
    </div>
  );
}
