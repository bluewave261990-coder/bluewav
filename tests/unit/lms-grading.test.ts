import { describe, expect, it } from 'vitest';
import { calculateCourseProgress, calculateExamResult } from '@/lib/lms/grading';

describe('LMS progress & Examination grading engine', () => {
  it('computes percentage, grade band, and pass/fail accurately', () => {
    expect(calculateExamResult(92, 100, 40)).toEqual({ percentage: 92, grade: 'A+', passed: true });
    expect(calculateExamResult(80, 100, 40)).toEqual({ percentage: 80, grade: 'A', passed: true });
    expect(calculateExamResult(35, 50, 20)).toEqual({ percentage: 70, grade: 'B+', passed: true });
    expect(calculateExamResult(39, 100, 40)).toEqual({ percentage: 39, grade: 'F', passed: false });
  });

  it('clamps marks within [0, maxMarks]', () => {
    expect(calculateExamResult(120, 100, 40).percentage).toBe(100);
    expect(calculateExamResult(-5, 100, 40)).toEqual({ percentage: 0, grade: 'F', passed: false });
  });

  it('computes course progress percentage safely', () => {
    expect(calculateCourseProgress(0, 0)).toBe(0);
    expect(calculateCourseProgress(3, 12)).toBe(25);
    expect(calculateCourseProgress(15, 12)).toBe(100);
  });
});
