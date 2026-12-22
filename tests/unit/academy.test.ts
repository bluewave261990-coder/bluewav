import { describe, expect, it } from 'vitest';
import { calculateAttendanceStats, hasTimeOverlap } from '@/lib/academy/scheduling';
import { attendanceCorrectionSchema } from '@/lib/validation/academy';

describe('Academy scheduling & attendance rules', () => {
  it('detects overlapping faculty/classroom intervals using half-open [start, end)', () => {
    expect(
      hasTimeOverlap(
        { startAt: '2026-12-22T10:00:00Z', endAt: '2026-12-22T11:00:00Z' },
        { startAt: '2026-12-22T10:30:00Z', endAt: '2026-12-22T11:30:00Z' }
      )
    ).toBe(true);

    // Back-to-back sessions MUST NOT overlap
    expect(
      hasTimeOverlap(
        { startAt: '2026-12-22T10:00:00Z', endAt: '2026-12-22T11:00:00Z' },
        { startAt: '2026-12-22T11:00:00Z', endAt: '2026-12-22T12:00:00Z' }
      )
    ).toBe(false);
  });

  it('computes attendance percentage excluding holidays & cancelled classes', () => {
    const stats = calculateAttendanceStats([
      'present',
      'present',
      'late',
      'absent',
      'holiday',
      'cancelled_class',
      'makeup_class',
    ]);
    // Tracked = 5 (present x2, late, absent, makeup); attended = 4 => 80%
    expect(stats.totalTracked).toBe(5);
    expect(stats.percentage).toBe(80);
  });

  it('enforces mandatory reason on attendance corrections', () => {
    expect(
      attendanceCorrectionSchema.safeParse({
        attendance_id: '11111111-1111-4111-8111-111111111111',
        new_status: 'present',
        reason: 'ok',
      }).success
    ).toBe(false);

    expect(
      attendanceCorrectionSchema.safeParse({
        attendance_id: '11111111-1111-4111-8111-111111111111',
        new_status: 'present',
        reason: 'Student arrived right after roll call; confirmed by desk.',
      }).success
    ).toBe(true);
  });
});
