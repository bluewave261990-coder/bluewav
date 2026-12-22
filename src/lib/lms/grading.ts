export interface GradeResult {
  percentage: number;
  grade: string;
  passed: boolean;
}

/**
 * Server-side examination result calculator.
 * Never trusts client-computed percentage, grade, or pass/fail status.
 */
export function calculateExamResult(
  marksObtained: number,
  maxMarks: number,
  passingMarks: number
): GradeResult {
  const safeMax = Math.max(1, maxMarks);
  const clampedMarks = Math.max(0, Math.min(safeMax, marksObtained));
  const percentage = Math.round((clampedMarks / safeMax) * 10000) / 100;
  const passed = clampedMarks >= passingMarks;

  let grade = 'F';
  if (!passed) {
    grade = 'F';
  } else if (percentage >= 90) {
    grade = 'A+';
  } else if (percentage >= 80) {
    grade = 'A';
  } else if (percentage >= 70) {
    grade = 'B+';
  } else if (percentage >= 60) {
    grade = 'B';
  } else if (percentage >= 50) {
    grade = 'C';
  } else {
    grade = 'D';
  }

  return { percentage, grade, passed };
}

export function calculateCourseProgress(completedLessons: number, totalLessons: number): number {
  if (totalLessons <= 0) return 0;
  const clamped = Math.max(0, Math.min(totalLessons, completedLessons));
  return Math.round((clamped / totalLessons) * 1000) / 10;
}
