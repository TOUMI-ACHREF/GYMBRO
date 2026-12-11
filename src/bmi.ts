export function calcBmi(weightKg: number, heightCm: number) {
  if (!Number.isFinite(weightKg) || !Number.isFinite(heightCm) || weightKg <= 0 || heightCm <= 0) {
    return null;
  }
  const meters = heightCm / 100;
  const value = weightKg / (meters * meters);
  return Math.round(value * 10) / 10;
}

export function bmiLabel(bmi: number) {
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Normal';
  if (bmi < 30) return 'Overweight';
  return 'Obese';
}

export function bmiTone(bmi: number): 'success' | 'warn' | 'danger' {
  if (bmi >= 18.5 && bmi < 25) return 'success';
  if (bmi >= 17 && bmi < 30) return 'warn';
  return 'danger';
}
