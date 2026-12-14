import { ExerciseKey } from '@/types/workout';

export type PoseGroup =
  | 'push_up'
  | 'incline_push_up'
  | 'decline_push_up'
  | 'squat'
  | 'box_squat'
  | 'lunge'
  | 'plank'
  | 'mountain_climber'
  | 'table_row'
  | 'towel_row'
  | 'planche_lean'
  | 'frog_stand'
  | 'wall_handstand'
  | 'tuck_l_sit'
  | 'pull_up'
  | 'tuck_planche'
  | 'front_lever'
  | 'handstand_push_up';

export interface IllustrationConfig {
  poseGroup: PoseGroup;
  motionLabel: string;
}

const CONFIG_MAP: Record<ExerciseKey, IllustrationConfig> = {
  push_ups: { poseGroup: 'push_up', motionLabel: 'Turun & Dorong Naik' },
  max_push_ups: { poseGroup: 'push_up', motionLabel: 'Repetisi Maksimal Rapi' },
  incline_push_ups: { poseGroup: 'incline_push_up', motionLabel: 'Dorong dari Permukaan Tinggi' },
  decline_push_ups: { poseGroup: 'decline_push_up', motionLabel: 'Kaki di Atas Bangku' },
  squats: { poseGroup: 'squat', motionLabel: 'Pinggul Turun & Berdiri' },
  box_squats: { poseGroup: 'box_squat', motionLabel: 'Sentuh Kursi & Berdiri' },
  lunges: { poseGroup: 'lunge', motionLabel: 'Turun Lutut 90° Bergantian' },
  plank: { poseGroup: 'plank', motionLabel: 'Tahan Badan Lurus (Isometrik)' },
  mountain_climbers: { poseGroup: 'mountain_climber', motionLabel: 'Tarik Lutut Bergantian' },
  table_rows: { poseGroup: 'table_row', motionLabel: 'Tarik Dada ke Tepi Meja' },
  towel_rows: { poseGroup: 'towel_row', motionLabel: 'Tarik Badan dengan Handuk' },
  planche_lean: { poseGroup: 'planche_lean', motionLabel: 'Condongkan Bahu ke Depan' },
  frog_stand: { poseGroup: 'frog_stand', motionLabel: 'Tahan Keseimbangan Lutut-Lengan' },
  wall_handstand: { poseGroup: 'wall_handstand', motionLabel: 'Tahan Handstand di Tembok' },
  tuck_l_sit: { poseGroup: 'tuck_l_sit', motionLabel: 'Angkat Pinggul & Lutut' },
  pull_ups: { poseGroup: 'pull_up', motionLabel: 'Tarik Dagu Melewati Palang' },
  tuck_planche: { poseGroup: 'tuck_planche', motionLabel: 'Angkat Tubuh dengan Lengan Lurus' },
  front_lever: { poseGroup: 'front_lever', motionLabel: 'Tahan Punggung Sejajar Lantai' },
  handstand_push_ups: { poseGroup: 'handstand_push_up', motionLabel: 'Turun & Dorong Handstand' },
};

export function getIllustrationConfig(key: ExerciseKey): IllustrationConfig {
  return CONFIG_MAP[key];
}
