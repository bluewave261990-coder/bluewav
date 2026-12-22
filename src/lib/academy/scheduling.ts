export interface TimeWindow {
  startAt: string | Date;
  endAt: string | Date;
}

/**
 * Returns true if two half-open intervals [start, end) overlap.
 * Mirrors PostgreSQL tstzrange(start_at, end_at, '[)') && tstzrange(...).
 */
export function hasTimeOverlap(a: TimeWindow, b: TimeWindow): boolean {
  const aStart = new Date(a.startAt).getTime();
  const aEnd = new Date(a.endAt).getTime();
  const bStart = new Date(b.startAt).getTime();
  const bEnd = new Date(b.endAt).getTime();
  if ([aStart, aEnd, bStart, bEnd].some(Number.isNaN)) return false;
  return aStart < bEnd && bStart < aEnd;
}

export interface AttendanceCounts {
  totalTracked: number;
  present: number;
  late: number;
  absent: number;
  leave: number;
  makeup: number;
  percentage: number;
}

/**
 * Calculates attendance percentage excluding holidays and cancelled classes.
 * Late and makeup classes count as attended.
 */
export function calculateAttendanceStats(statuses: string[]): AttendanceCounts {
  let present = 0;
  let late = 0;
  let absent = 0;
  let leave = 0;
  let makeup = 0;

  for (const s of statuses) {
    if (s === 'present') present += 1;
    else if (s === 'late') late += 1;
    else if (s === 'absent') absent += 1;
    else if (s === 'leave') leave += 1;
    else if (s === 'makeup_class') makeup += 1;
    // 'holiday' and 'cancelled_class' excluded from denominator
  }

  const totalTracked = present + late + absent + leave + makeup;
  const attended = present + late + makeup;
  const percentage = totalTracked === 0 ? 0 : Math.round((attended / totalTracked) * 1000) / 10;

  return { totalTracked, present, late, absent, leave, makeup, percentage };
}
