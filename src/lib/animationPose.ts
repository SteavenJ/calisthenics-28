import { PoseGroup } from '@/data/illustrationMeta';

export interface Point2D {
  x: number;
  y: number;
}

export interface Pose2D {
  ankle: Point2D;
  knee: Point2D;
  hip: Point2D;
  shoulder: Point2D;
  elbow: Point2D;
  wrist: Point2D;
  head: Point2D;
  /** Optional secondary leg for split-stance / alternating exercises */
  backAnkle?: Point2D;
  backKnee?: Point2D;
  shadowRx: number;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpPt(a: Point2D, b: Point2D, t: number): Point2D {
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) };
}

function easeInOut(t: number): number {
  return 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, t)));
}

/**
 * Natural calisthenics rep tempo (2.6s cycle):
 * - 0.0..1.1s: controlled eccentric (0 -> 1)
 * - 1.1..1.4s: brief pause at bottom (1)
 * - 1.4..2.3s: smooth concentric push/pull (1 -> 0)
 * - 2.3..2.6s: brief lock-out breath at top (0)
 */
export function repTempo(elapsedSeconds: number): number {
  const cycle = 2.6;
  const phase = ((elapsedSeconds % cycle) + cycle) % cycle;

  if (phase < 1.1) return easeInOut(phase / 1.1);
  if (phase < 1.4) return 1;
  if (phase < 2.3) return 1 - easeInOut((phase - 1.4) / 0.9);
  return 0;
}

export function compute2DPose(poseGroup: PoseGroup, p: number, timeSec = 0): Pose2D {
  const breathe = Math.sin(timeSec * 2.2) * 1.5;

  switch (poseGroup) {
    case 'push_up':
    case 'planche_lean': {
      const lean = poseGroup === 'planche_lean' ? 14 : 0;
      const top: Pose2D = {
        ankle: { x: 74, y: 174 },
        knee: { x: 112, y: 158 },
        hip: { x: 152, y: 140 },
        shoulder: { x: 224 + lean, y: 112 },
        elbow: { x: 230 + lean * 0.5, y: 143 },
        wrist: { x: 234, y: 174 },
        head: { x: 250 + lean, y: 98 },
        shadowRx: 94,
      };
      const bottom: Pose2D = {
        ankle: { x: 74, y: 174 },
        knee: { x: 112, y: 168 },
        hip: { x: 152, y: 160 },
        shoulder: { x: 226 + lean, y: 152 },
        elbow: { x: 204 + lean * 0.5, y: 156 }, // elbow bends backward/outward naturally!
        wrist: { x: 234, y: 174 },
        head: { x: 252 + lean, y: 140 },
        shadowRx: 106,
      };
      const t = poseGroup === 'planche_lean' ? p * 0.35 : p;
      return {
        ankle: lerpPt(top.ankle, bottom.ankle, t),
        knee: lerpPt(top.knee, bottom.knee, t),
        hip: lerpPt(top.hip, bottom.hip, t),
        shoulder: lerpPt(top.shoulder, bottom.shoulder, t),
        elbow: lerpPt(top.elbow, bottom.elbow, t),
        wrist: top.wrist,
        head: lerpPt(top.head, bottom.head, t),
        shadowRx: lerp(top.shadowRx, bottom.shadowRx, t),
      };
    }

    case 'incline_push_up': {
      const top: Pose2D = {
        ankle: { x: 72, y: 174 },
        knee: { x: 114, y: 150 },
        hip: { x: 154, y: 126 },
        shoulder: { x: 218, y: 88 },
        elbow: { x: 232, y: 106 },
        wrist: { x: 244, y: 122 },
        head: { x: 238, y: 68 },
        shadowRx: 88,
      };
      const bottom: Pose2D = {
        ankle: { x: 72, y: 174 },
        knee: { x: 114, y: 158 },
        hip: { x: 154, y: 142 },
        shoulder: { x: 226, y: 114 },
        elbow: { x: 204, y: 122 },
        wrist: { x: 244, y: 122 },
        head: { x: 246, y: 94 },
        shadowRx: 96,
      };
      return {
        ankle: top.ankle,
        knee: lerpPt(top.knee, bottom.knee, p),
        hip: lerpPt(top.hip, bottom.hip, p),
        shoulder: lerpPt(top.shoulder, bottom.shoulder, p),
        elbow: lerpPt(top.elbow, bottom.elbow, p),
        wrist: top.wrist,
        head: lerpPt(top.head, bottom.head, p),
        shadowRx: lerp(top.shadowRx, bottom.shadowRx, p),
      };
    }

    case 'decline_push_up': {
      const top: Pose2D = {
        ankle: { x: 78, y: 128 },
        knee: { x: 118, y: 126 },
        hip: { x: 158, y: 124 },
        shoulder: { x: 230, y: 118 },
        elbow: { x: 234, y: 146 },
        wrist: { x: 238, y: 174 },
        head: { x: 256, y: 108 },
        shadowRx: 96,
      };
      const bottom: Pose2D = {
        ankle: { x: 78, y: 128 },
        knee: { x: 118, y: 138 },
        hip: { x: 158, y: 148 },
        shoulder: { x: 232, y: 154 },
        elbow: { x: 208, y: 156 },
        wrist: { x: 238, y: 174 },
        head: { x: 258, y: 146 },
        shadowRx: 106,
      };
      return {
        ankle: top.ankle,
        knee: lerpPt(top.knee, bottom.knee, p),
        hip: lerpPt(top.hip, bottom.hip, p),
        shoulder: lerpPt(top.shoulder, bottom.shoulder, p),
        elbow: lerpPt(top.elbow, bottom.elbow, p),
        wrist: top.wrist,
        head: lerpPt(top.head, bottom.head, p),
        shadowRx: lerp(top.shadowRx, bottom.shadowRx, p),
      };
    }

    case 'squat':
    case 'box_squat': {
      const top: Pose2D = {
        ankle: { x: 162, y: 174 },
        knee: { x: 158, y: 136 },
        hip: { x: 166, y: 98 },
        shoulder: { x: 162, y: 56 },
        elbow: { x: 154, y: 80 },
        wrist: { x: 148, y: 100 },
        head: { x: 160, y: 34 },
        shadowRx: 46,
      };
      const bottom: Pose2D = {
        ankle: { x: 162, y: 174 },
        knee: { x: 136, y: 138 },
        hip: { x: 186, y: 132 },
        shoulder: { x: 162, y: 88 },
        elbow: { x: 134, y: 90 },
        wrist: { x: 108, y: 90 }, // arms reach forward smoothly for counterbalance
        head: { x: 156, y: 66 },
        shadowRx: 66,
      };
      return {
        ankle: top.ankle,
        knee: lerpPt(top.knee, bottom.knee, p),
        hip: lerpPt(top.hip, bottom.hip, p),
        shoulder: lerpPt(top.shoulder, bottom.shoulder, p),
        elbow: lerpPt(top.elbow, bottom.elbow, p),
        wrist: lerpPt(top.wrist, bottom.wrist, p),
        head: lerpPt(top.head, bottom.head, p),
        shadowRx: lerp(top.shadowRx, bottom.shadowRx, p),
      };
    }

    case 'lunge': {
      const top: Pose2D = {
        ankle: { x: 206, y: 174 },
        knee: { x: 196, y: 136 },
        hip: { x: 174, y: 98 },
        shoulder: { x: 174, y: 56 },
        elbow: { x: 178, y: 80 },
        wrist: { x: 182, y: 100 },
        head: { x: 174, y: 34 },
        backAnkle: { x: 124, y: 174 },
        backKnee: { x: 144, y: 138 },
        shadowRx: 70,
      };
      const bottom: Pose2D = {
        ankle: { x: 206, y: 174 },
        knee: { x: 206, y: 132 },
        hip: { x: 172, y: 126 },
        shoulder: { x: 172, y: 82 },
        elbow: { x: 176, y: 104 },
        wrist: { x: 180, y: 120 },
        head: { x: 172, y: 60 },
        backAnkle: { x: 124, y: 174 },
        backKnee: { x: 146, y: 162 },
        shadowRx: 78,
      };
      return {
        ankle: top.ankle,
        knee: lerpPt(top.knee, bottom.knee, p),
        hip: lerpPt(top.hip, bottom.hip, p),
        shoulder: lerpPt(top.shoulder, bottom.shoulder, p),
        elbow: lerpPt(top.elbow, bottom.elbow, p),
        wrist: lerpPt(top.wrist, bottom.wrist, p),
        head: lerpPt(top.head, bottom.head, p),
        backAnkle: top.backAnkle,
        backKnee: lerpPt(top.backKnee!, bottom.backKnee!, p),
        shadowRx: lerp(top.shadowRx, bottom.shadowRx, p),
      };
    }

    case 'plank': {
      return {
        ankle: { x: 74, y: 174 },
        knee: { x: 114, y: 160 },
        hip: { x: 154, y: 146 + breathe * 0.5 },
        shoulder: { x: 224, y: 130 + breathe * 0.6 },
        elbow: { x: 224, y: 172 },
        wrist: { x: 248, y: 174 },
        head: { x: 250, y: 120 + breathe * 0.6 },
        shadowRx: 96,
      };
    }

    case 'mountain_climber': {
      const alt = (Math.sin(timeSec * 5.2) + 1) / 2;
      return {
        ankle: { x: lerp(80, 152, alt), y: lerp(174, 154, alt) },
        knee: { x: lerp(116, 178, alt), y: lerp(156, 138, alt) },
        hip: { x: 148, y: 138 },
        shoulder: { x: 222, y: 114 },
        elbow: { x: 228, y: 144 },
        wrist: { x: 234, y: 174 },
        head: { x: 248, y: 102 },
        backAnkle: { x: lerp(152, 80, alt), y: lerp(154, 174, alt) },
        backKnee: { x: lerp(178, 116, alt), y: lerp(138, 156, alt) },
        shadowRx: 92,
      };
    }

    case 'table_row':
    case 'towel_row': {
      const low: Pose2D = {
        ankle: { x: 96, y: 174 },
        knee: { x: 134, y: 162 },
        hip: { x: 172, y: 148 },
        shoulder: { x: 226, y: 134 },
        elbow: { x: 218, y: 116 },
        wrist: { x: 210, y: 98 },
        head: { x: 246, y: 122 },
        shadowRx: 86,
      };
      const high: Pose2D = {
        ankle: { x: 96, y: 174 },
        knee: { x: 134, y: 154 },
        hip: { x: 172, y: 134 },
        shoulder: { x: 218, y: 108 },
        elbow: { x: 232, y: 118 },
        wrist: { x: 210, y: 98 },
        head: { x: 240, y: 96 },
        shadowRx: 82,
      };
      return {
        ankle: low.ankle,
        knee: lerpPt(low.knee, high.knee, p),
        hip: lerpPt(low.hip, high.hip, p),
        shoulder: lerpPt(low.shoulder, high.shoulder, p),
        elbow: lerpPt(low.elbow, high.elbow, p),
        wrist: low.wrist,
        head: lerpPt(low.head, high.head, p),
        shadowRx: lerp(low.shadowRx, high.shadowRx, p),
      };
    }

    case 'pull_up': {
      const low: Pose2D = {
        ankle: { x: 180, y: 168 },
        knee: { x: 180, y: 140 },
        hip: { x: 180, y: 114 },
        shoulder: { x: 180, y: 78 },
        elbow: { x: 172, y: 58 },
        wrist: { x: 172, y: 38 },
        head: { x: 180, y: 58 },
        shadowRx: 44,
      };
      const high: Pose2D = {
        ankle: { x: 180, y: 140 },
        knee: { x: 180, y: 112 },
        hip: { x: 180, y: 86 },
        shoulder: { x: 180, y: 50 },
        elbow: { x: 158, y: 64 },
        wrist: { x: 172, y: 38 },
        head: { x: 180, y: 30 },
        shadowRx: 40,
      };
      return {
        ankle: lerpPt(low.ankle, high.ankle, p),
        knee: lerpPt(low.knee, high.knee, p),
        hip: lerpPt(low.hip, high.hip, p),
        shoulder: lerpPt(low.shoulder, high.shoulder, p),
        elbow: lerpPt(low.elbow, high.elbow, p),
        wrist: low.wrist,
        head: lerpPt(low.head, high.head, p),
        shadowRx: lerp(low.shadowRx, high.shadowRx, p),
      };
    }

    case 'wall_handstand':
    case 'handstand_push_up': {
      const top: Pose2D = {
        ankle: { x: 196, y: 30 },
        knee: { x: 194, y: 54 },
        hip: { x: 192, y: 82 },
        shoulder: { x: 192, y: 120 },
        elbow: { x: 192, y: 147 },
        wrist: { x: 192, y: 174 },
        head: { x: 184, y: 136 },
        shadowRx: 46,
      };
      const bottom: Pose2D = {
        ankle: { x: 196, y: 56 },
        knee: { x: 194, y: 80 },
        hip: { x: 192, y: 108 },
        shoulder: { x: 192, y: 146 },
        elbow: { x: 172, y: 156 },
        wrist: { x: 192, y: 174 },
        head: { x: 184, y: 160 },
        shadowRx: 54,
      };
      const t = poseGroup === 'handstand_push_up' ? p : 0;
      return {
        ankle: lerpPt(top.ankle, bottom.ankle, t),
        knee: lerpPt(top.knee, bottom.knee, t),
        hip: lerpPt(top.hip, bottom.hip, t),
        shoulder: lerpPt(top.shoulder, bottom.shoulder, t),
        elbow: lerpPt(top.elbow, bottom.elbow, t),
        wrist: top.wrist,
        head: lerpPt(top.head, bottom.head, t),
        shadowRx: lerp(top.shadowRx, bottom.shadowRx, t),
      };
    }

    case 'tuck_l_sit': {
      return {
        ankle: { x: 206, y: 146 + breathe },
        knee: { x: 196, y: 120 + breathe },
        hip: { x: 164, y: 134 + breathe * 0.6 },
        shoulder: { x: 158, y: 94 + breathe * 0.6 },
        elbow: { x: 162, y: 134 },
        wrist: { x: 164, y: 174 },
        head: { x: 158, y: 72 + breathe * 0.6 },
        shadowRx: 52,
      };
    }

    case 'frog_stand':
    case 'tuck_planche': {
      return {
        ankle: { x: 130, y: 148 + breathe },
        knee: { x: 166, y: 136 + breathe },
        hip: { x: 144, y: 130 + breathe * 0.6 },
        shoulder: { x: 210, y: 122 + breathe * 0.6 },
        elbow: { x: 204, y: 148 },
        wrist: { x: 214, y: 174 },
        head: { x: 234, y: 112 + breathe * 0.6 },
        shadowRx: 64,
      };
    }

    case 'front_lever': {
      return {
        ankle: { x: 122, y: 112 + breathe },
        knee: { x: 154, y: 98 + breathe },
        hip: { x: 142, y: 114 + breathe * 0.6 },
        shoulder: { x: 204, y: 106 + breathe * 0.6 },
        elbow: { x: 192, y: 72 },
        wrist: { x: 180, y: 38 },
        head: { x: 226, y: 102 + breathe * 0.6 },
        shadowRx: 72,
      };
    }
  }
}
