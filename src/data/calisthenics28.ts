import { ExerciseDefinition, ExerciseKey, ProgramDay, ProgramExercise, WorkoutProgram } from '@/types/workout';

export const EXERCISE_CATALOG: Record<ExerciseKey, ExerciseDefinition> = {
  push_ups: {
    key: 'push_ups',
    name: 'Push-Ups',
    category: 'upper',
    metricType: 'reps',
    targetMuscles: 'Dada, Bahu Depan, Trisep, Core',
    formCues: [
      'Posisi badan lurus dari kepala hingga tumit (plank line).',
      'Siku membentuk sudut ~45° dari badan, bukan melebar 90°.',
      'Turunkan dada mendekati lantai, lalu dorong penuh ke atas.',
    ],
  },
  incline_push_ups: {
    key: 'incline_push_ups',
    name: 'Incline Push-Ups',
    category: 'upper',
    metricType: 'reps',
    targetMuscles: 'Dada Bawah, Bahu, Trisep',
    formCues: [
      'Letakkan tangan di permukaan lebih tinggi (bangku, meja kokoh, atau dinding).',
      'Jaga pinggul tetap sejajar dan tidak turun atau terlalu naik.',
      'Cocok untuk membangun kekuatan dasar sebelum push-up standar.',
    ],
  },
  decline_push_ups: {
    key: 'decline_push_ups',
    name: 'Decline Push-Ups',
    category: 'upper',
    metricType: 'reps',
    targetMuscles: 'Dada Atas, Bahu Depan, Trisep',
    formCues: [
      'Letakkan ujung kaki di atas bangku atau anak tangga, tangan di lantai.',
      'Kencangkan perut agar punggung bawah tidak melengkung.',
      'Turunkan dada terkontrol dan dorong kuat ke posisi awal.',
    ],
  },
  squats: {
    key: 'squats',
    name: 'Squats',
    category: 'lower',
    metricType: 'reps',
    targetMuscles: 'Paha Depan (Quads), Glutes, Hamstring',
    formCues: [
      'Buka kaki selebar bahu, ujung kaki sedikit mengarah keluar.',
      'Dorong pinggul ke belakang seperti hendak duduk, dada tetap tegak.',
      'Pastikan lutut searah dengan ujung kaki dan tidak ambruk ke dalam.',
    ],
  },
  lunges: {
    key: 'lunges',
    name: 'Lunges',
    category: 'lower',
    metricType: 'reps',
    targetMuscles: 'Paha, Glutes, Keseimbangan Pinggul',
    formCues: [
      'Langkahkan satu kaki ke depan dan turunkan pinggul hingga kedua lutut ~90°.',
      'Jaga tubuh bagian atas tetap tegak dan pandangan lurus ke depan.',
      'Dorong kembali ke posisi berdiri lewat tumit kaki depan.',
    ],
  },
  plank: {
    key: 'plank',
    name: 'Plank',
    category: 'core',
    metricType: 'seconds',
    targetMuscles: 'Core, Perut Dalam, Punggung Bawah, Bahu',
    formCues: [
      'Tumpukan lengan bawah tepat di bawah bahu.',
      'Kencangkan otot perut dan bokong agar pinggul tidak turun.',
      'Bernapas teratur sepanjang durasi timer.',
    ],
  },
  mountain_climbers: {
    key: 'mountain_climbers',
    name: 'Mountain Climbers',
    category: 'core',
    metricType: 'seconds',
    targetMuscles: 'Core, Bahu, Kardio, Fleksor Pinggul',
    formCues: [
      'Mulai dari posisi high plank dengan tangan tepat di bawah bahu.',
      'Tarik lutut kanan dan kiri secara bergantian ke arah dada dengan ritme stabil.',
      'Jaga pinggul tetap rendah dan tidak memantul naik-turun berlebihan.',
    ],
  },
  max_push_ups: {
    key: 'max_push_ups',
    name: 'Max Push-Ups (Test)',
    category: 'test',
    metricType: 'max_reps',
    targetMuscles: 'Evaluasi Kekuatan & Daya Tahan Tubuh Atas',
    formCues: [
      'Lakukan push-up dengan teknik rapi sebanyak mungkin dalam 1 set maksimal.',
      'Berhenti saat bentuk gerakan mulai rusak (pinggul turun atau siku tidak penuh).',
      'Catat hasil maksimal Anda untuk memantau progres di Day 7, 15, dan 28.',
    ],
  },
  box_squats: {
    key: 'box_squats',
    name: 'Box Squat (ke Kursi)',
    category: 'lower',
    metricType: 'reps',
    targetMuscles: 'Paha Depan, Glutes, Kontrol Lutut',
    formCues: [
      'Berdiri membelakangi kursi kokoh selebar bahu.',
      'Turun perlahan sampai bokong menyentuh dudukan kursi tanpa menjatuhkan badan.',
      'Berdiri kembali dengan mendorong lewat tumit tanpa bantuan tangan.',
    ],
  },
  table_rows: {
    key: 'table_rows',
    name: 'Table Row (Inverted Row)',
    category: 'upper',
    metricType: 'reps',
    targetMuscles: 'Punggung Atas, Lats, Bisep, Core',
    formCues: [
      'Pastikan meja kokoh (bukan meja lipat atau kaca).',
      'Berbaring di bawah meja, pegang tepi meja, badan lurus dari bahu ke tumit.',
      'Tarik dada ke arah tepi meja dan turunkan perlahan.',
    ],
  },
  towel_rows: {
    key: 'towel_rows',
    name: 'Standing Towel Row',
    category: 'upper',
    metricType: 'reps',
    targetMuscles: 'Punggung, Bisep (Regresi Aman)',
    formCues: [
      'Lilitkan handuk pada gagang pintu yang terkunci rapat.',
      'Condongkan badan ke belakang dengan tangan lurus.',
      'Tarik dada mendekati pintu dengan merapatkan tulang belikat.',
    ],
  },
  planche_lean: {
    key: 'planche_lean',
    name: 'Planche Lean',
    category: 'core',
    metricType: 'seconds',
    targetMuscles: 'Bahu Depan, Pergelangan Tangan, Core',
    formCues: [
      'Mulai dari posisi high plank, kunci siku lurus penuh.',
      'Condongkan bahu ke depan melewati pergelangan tangan.',
      'Tahan pinggul sejajar dan dorong lantai menjauh (protraksi bahu).',
    ],
  },
  frog_stand: {
    key: 'frog_stand',
    name: 'Frog Stand / Crow',
    category: 'core',
    metricType: 'seconds',
    targetMuscles: 'Keseimbangan Tangan, Bahu, Core',
    formCues: [
      'Letakkan kedua tangan selebar bahu di lantai, jari terbuka mencengkeram.',
      'Tempelkan lutut di bagian belakang lengan atas/trisep.',
      'Condongkan berat badan perlahan ke depan sampai kaki terangkat.',
    ],
  },
  wall_handstand: {
    key: 'wall_handstand',
    name: 'Wall Handstand',
    category: 'upper',
    metricType: 'seconds',
    targetMuscles: 'Bahu, Stabilitas Core, Keseimbangan',
    formCues: [
      'Menghadap atau membelakangi tembok dengan tangan kokoh di lantai.',
      'Dorong bahu ke atas (elevasi) dan kencangkan perut agar punggung tidak melengkung.',
      'Tahan sesuai target waktu dengan napas teratur.',
    ],
  },
  tuck_l_sit: {
    key: 'tuck_l_sit',
    name: 'Tuck L-Sit',
    category: 'core',
    metricType: 'seconds',
    targetMuscles: 'Core Bawah, Fleksor Pinggul, Trisep',
    formCues: [
      'Tumpukan tangan di lantai atau parallettes di samping pinggul.',
      'Tekan bahu ke bawah menjauh dari telinga, angkat pinggul dan lutut ke dada.',
      'Tahan posisi menggantung dengan lengan tetap lurus.',
    ],
  },
  pull_ups: {
    key: 'pull_ups',
    name: 'Pull-Ups',
    category: 'upper',
    metricType: 'reps',
    targetMuscles: 'Lats, Punggung Atas, Bisep, Grip',
    formCues: [
      'Gantung di palang selebar bahu dengan bahu aktif (scapular pull).',
      'Tarik dada ke arah palang tanpa mengayunkan kaki.',
      'Turun penuh terkontrol hingga lengan lurus.',
    ],
  },
  tuck_planche: {
    key: 'tuck_planche',
    name: 'Tuck Planche',
    category: 'upper',
    metricType: 'seconds',
    targetMuscles: 'Bahu Depan, Core, Protraksi Skapula',
    formCues: [
      'Tangan di lantai/parallettes, siku terkunci lurus.',
      'Tarik lutut rapat ke dada dan angkat seluruh tubuh dari lantai.',
      'Pertahankan punggung rata dan bahu condong ke depan.',
    ],
  },
  front_lever: {
    key: 'front_lever',
    name: 'Tuck Front Lever',
    category: 'upper',
    metricType: 'seconds',
    targetMuscles: 'Lats, Punggung, Core, Lengan Lurus',
    formCues: [
      'Gantung di palang dengan lengan lurus terkunci.',
      'Tarik lutut ke dada dan putar punggung sejajar lantai.',
      'Tahan posisi horizontal tanpa menekuk siku.',
    ],
  },
  handstand_push_ups: {
    key: 'handstand_push_ups',
    name: 'Handstand Push-Ups',
    category: 'upper',
    metricType: 'reps',
    targetMuscles: 'Bahu Penuh, Trisep, Core',
    formCues: [
      'Mulai dari posisi handstand stabil (tembok atau bebas).',
      'Turunkan kepala terkontrol membentuk segitiga dengan kedua tangan.',
      'Dorong kuat kembali ke posisi lengan lurus penuh.',
    ],
  },
};

const ex = (
  day: number,
  idx: number,
  exerciseKey: ExerciseKey,
  sets: number,
  target: number,
  perSide = false,
  restSeconds = 45
): ProgramExercise => ({
  id: `d${day}-e${idx}`,
  exerciseKey,
  sets,
  target,
  perSide,
  restSeconds,
});

const workoutDay = (dayNumber: number, title: string, exercises: ProgramExercise[]): ProgramDay => ({
  dayNumber,
  type: 'workout',
  title,
  exercises,
});

const restDay = (dayNumber: number): ProgramDay => ({
  dayNumber,
  type: 'rest',
  title: 'Rest & Recovery Day',
  exercises: [],
});

const testDay = (dayNumber: number, title: string): ProgramDay => ({
  dayNumber,
  type: 'test',
  title,
  exercises: [ex(dayNumber, 1, 'max_push_ups', 1, 0, false, 0)],
});

export const CALISTHENICS_28_PROGRAM: WorkoutProgram = {
  id: 'calisthenics-28-default',
  title: '28-Day Calisthenics Challenge',
  subtitle: 'For Men Who Haven’t Trained in Years — Functional Strength Without a Gym',
  durationDays: 28,
  isDefault: true,
  createdAt: '2026-11-23T00:00:00Z',
  days: [
    workoutDay(1, 'Day 1 • Foundation', [
      ex(1, 1, 'push_ups', 3, 8),
      ex(1, 2, 'squats', 3, 10),
      ex(1, 3, 'plank', 1, 20),
    ]),
    workoutDay(2, 'Day 2 • Incline & Mobility', [
      ex(2, 1, 'incline_push_ups', 3, 10),
      ex(2, 2, 'lunges', 2, 10, true),
      ex(2, 3, 'plank', 1, 25),
    ]),
    workoutDay(3, 'Day 3 • Strength & Cardio', [
      ex(3, 1, 'push_ups', 3, 10),
      ex(3, 2, 'squats', 3, 12),
      ex(3, 3, 'mountain_climbers', 1, 20),
    ]),
    restDay(4),
    workoutDay(5, 'Day 5 • Core Stability', [
      ex(5, 1, 'push_ups', 3, 10),
      ex(5, 2, 'lunges', 3, 8, true),
      ex(5, 3, 'plank', 1, 30),
    ]),
    workoutDay(6, 'Day 6 • Volume Builder', [
      ex(6, 1, 'incline_push_ups', 3, 12),
      ex(6, 2, 'squats', 3, 12),
      ex(6, 3, 'mountain_climbers', 1, 25),
    ]),
    testDay(7, 'Day 7 • Week 1 Max Push-Ups Test'),
    restDay(8),
    workoutDay(9, 'Day 9 • Decline Intro', [
      ex(9, 1, 'decline_push_ups', 3, 8),
      ex(9, 2, 'lunges', 3, 10, true),
      ex(9, 3, 'mountain_climbers', 1, 30),
    ]),
    workoutDay(10, 'Day 10 • 4-Set Push', [
      ex(10, 1, 'push_ups', 4, 12),
      ex(10, 2, 'squats', 3, 15),
      ex(10, 3, 'plank', 1, 35),
    ]),
    workoutDay(11, 'Day 11 • Lower Endurance', [
      ex(11, 1, 'push_ups', 4, 12),
      ex(11, 2, 'lunges', 3, 12, true),
      ex(11, 3, 'plank', 1, 40),
    ]),
    restDay(12),
    workoutDay(13, 'Day 13 • High-Rep Incline', [
      ex(13, 1, 'incline_push_ups', 3, 15),
      ex(13, 2, 'squats', 3, 15),
      ex(13, 3, 'mountain_climbers', 1, 35),
    ]),
    workoutDay(14, 'Day 14 • Midpoint Grind', [
      ex(14, 1, 'push_ups', 4, 12),
      ex(14, 2, 'squats', 4, 15),
      ex(14, 3, 'plank', 1, 40),
    ]),
    testDay(15, 'Day 15 • Midpoint Max Push-Ups Test'),
    restDay(16),
    workoutDay(17, 'Day 17 • Decline Progression', [
      ex(17, 1, 'decline_push_ups', 3, 10),
      ex(17, 2, 'lunges', 3, 12, true),
      ex(17, 3, 'mountain_climbers', 1, 40),
    ]),
    workoutDay(18, 'Day 18 • 4×15 Milestone', [
      ex(18, 1, 'push_ups', 4, 15),
      ex(18, 2, 'squats', 4, 15),
      ex(18, 3, 'plank', 1, 45),
    ]),
    workoutDay(19, 'Day 19 • Full Body Balance', [
      ex(19, 1, 'push_ups', 4, 15),
      ex(19, 2, 'lunges', 3, 15, true),
      ex(19, 3, 'plank', 1, 45),
    ]),
    restDay(20),
    workoutDay(21, 'Day 21 • Week 3 Finisher', [
      ex(21, 1, 'incline_push_ups', 3, 15),
      ex(21, 2, 'squats', 4, 15),
      ex(21, 3, 'mountain_climbers', 1, 45),
    ]),
    workoutDay(22, 'Day 22 • 5-Set Entry', [
      ex(22, 1, 'push_ups', 5, 12),
      ex(22, 2, 'squats', 4, 18),
      ex(22, 3, 'plank', 1, 50),
    ]),
    workoutDay(23, 'Day 23 • Peak Decline', [
      ex(23, 1, 'decline_push_ups', 4, 10),
      ex(23, 2, 'lunges', 3, 15, true),
      ex(23, 3, 'mountain_climbers', 1, 50),
    ]),
    restDay(24),
    workoutDay(25, 'Day 25 • Peak Volume', [
      ex(25, 1, 'push_ups', 5, 15),
      ex(25, 2, 'squats', 4, 18),
      ex(25, 3, 'plank', 1, 55),
    ]),
    workoutDay(26, 'Day 26 • 60s Plank Challenge', [
      ex(26, 1, 'push_ups', 5, 15),
      ex(26, 2, 'lunges', 3, 15, true),
      ex(26, 3, 'plank', 1, 60),
    ]),
    workoutDay(27, 'Day 27 • Taper & Burn', [
      ex(27, 1, 'incline_push_ups', 3, 20),
      ex(27, 2, 'squats', 4, 20),
      ex(27, 3, 'mountain_climbers', 1, 60),
    ]),
    testDay(28, 'Day 28 • Final Test: Max Push-Ups'),
  ],
};
