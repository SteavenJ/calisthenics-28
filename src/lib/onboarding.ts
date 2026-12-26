export type Gender = 'male' | 'female';

export interface BodyProfileInput {
  age: number;
  weightKg: number;
  heightCm: number;
  gender: Gender;
}

export interface StartingPointRecommendation {
  bmi: number;
  recommendedPhaseId: 'fase-00' | 'fase-01';
  initialScaling: number;
  reason: string;
}

export function computeBMI(weightKg: number, heightCm: number): number {
  const heightM = Math.max(0.5, heightCm / 100);
  return Number((weightKg / (heightM * heightM)).toFixed(1));
}

export function recommendStartingPoint(
  input: BodyProfileInput
): StartingPointRecommendation {
  const bmi = computeBMI(input.weightKg, input.heightCm);
  const isHighBmi = bmi >= 28;
  const isOlderAdult = input.age >= 45;
  const isFemale = input.gender === 'female';

  let scaling = 1.0;
  if (isHighBmi) scaling -= 0.15;
  else if (isOlderAdult) scaling -= 0.1;

  if (isFemale) {
    scaling = isHighBmi || isOlderAdult ? scaling - 0.05 : 0.85;
  }

  const initialScaling = Math.min(1.0, Math.max(0.7, Number(scaling.toFixed(2))));

  if (isHighBmi || isOlderAdult) {
    const reasons: string[] = [];
    if (isHighBmi) reasons.push(`BMI ${bmi} (≥ 28)`);
    if (isOlderAdult) reasons.push(`Usia ${input.age} thn (≥ 45)`);

    return {
      bmi,
      recommendedPhaseId: 'fase-00',
      initialScaling,
      reason: `${reasons.join(' & ')}: disarankan mulai aman dari Fase 00 (tanpa lompatan) dengan target awal ${Math.round(initialScaling * 100)}%.`,
    };
  }

  return {
    bmi,
    recommendedPhaseId: 'fase-01',
    initialScaling,
    reason: `BMI ${bmi} & Usia ${input.age} thn: siap mulai dari Fase 01 (Hari A–D) dengan target awal ${Math.round(initialScaling * 100)}%.`,
  };
}
