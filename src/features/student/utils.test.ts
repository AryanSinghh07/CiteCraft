import { describe, expect, it } from 'vitest';
import type { ClassSession, GradeEntry } from '@/types';
import {
  attendanceMessage,
  attendanceStatus,
  cgpa,
  cgpaToPercentage,
  formatTime,
  isoDay,
  relativeDue,
  requiredSgpa,
  semesterGpas,
  sessionsOverlap,
  taskGroup,
  todaysClasses,
} from './utils';

describe('attendanceStatus (the 75% rule)', () => {
  it('says how many classes you can miss', () => {
    // 30 of 36 = 83.3%; missing 4 more → 30/40 = 75%, missing 5 → 73%
    expect(attendanceStatus(30, 36, 75)).toMatchObject({ safe: true, canSkip: 4, mustAttend: 0 });
  });

  it('says how many classes you must attend', () => {
    // 20 of 30 = 66.7%; attending 10 in a row → 30/40 = 75%
    expect(attendanceStatus(20, 30, 75)).toMatchObject({ safe: false, mustAttend: 10, canSkip: 0 });
  });

  it('is exactly on the limit with 0 to spare', () => {
    expect(attendanceStatus(3, 4, 75)).toMatchObject({ safe: true, canSkip: 0, pct: 75 });
  });

  it('treats no classes yet as safe', () => {
    expect(attendanceStatus(0, 0, 75)).toEqual({ pct: 100, canSkip: 0, mustAttend: 0, safe: true });
  });

  it('handles 0% and 100% requirements', () => {
    expect(attendanceStatus(0, 10, 0).canSkip).toBe(Infinity);
    expect(attendanceStatus(9, 10, 100).mustAttend).toBe(Infinity);
  });
});

describe('attendanceMessage', () => {
  it.each([
    [{ attended: 0, total: 0, requiredPct: 75 }, 'No classes marked yet'],
    [{ attended: 30, total: 36, requiredPct: 75 }, 'You can miss 4 classes'],
    [{ attended: 4, total: 5, requiredPct: 75 }, "On the edge — don't miss the next class"],
    [{ attended: 20, total: 30, requiredPct: 75 }, 'Attend the next 10 classes to reach 75%'],
    [{ attended: 2, total: 3, requiredPct: 75 }, 'Attend the next 1 class to reach 75%'],
    [{ attended: 9, total: 10, requiredPct: 100 }, 'You need to attend every class'],
    [{ attended: 1, total: 10, requiredPct: 0 }, 'No minimum attendance'],
  ])('%o → %s', (course, message) => {
    expect(attendanceMessage(course)).toBe(message);
  });
});

describe('SGPA / CGPA', () => {
  const g = (semester: number, credits: number, gradePoint: number): GradeEntry => ({
    id: `${semester}-${credits}-${gradePoint}`,
    semester,
    courseName: 'Course',
    credits,
    gradePoint,
  });
  const grades = [g(1, 4, 9), g(1, 4, 8), g(2, 4, 10), g(2, 3, 9)];

  it('calculates a credit-weighted SGPA per semester, in order', () => {
    const [s1, s2] = semesterGpas([...grades].reverse());
    expect(s1).toMatchObject({ semester: 1, credits: 8, gpa: 8.5, courses: 2 });
    expect(s2.semester).toBe(2);
    expect(s2.gpa).toBeCloseTo(67 / 7, 10);
  });

  it('calculates the overall CGPA over every course', () => {
    expect(cgpa(grades).gpa).toBeCloseTo(135 / 15, 10);
    expect(cgpa([]).gpa).toBe(0);
  });

  it('finds the SGPA needed next semester for a target CGPA', () => {
    // now 135 points over 15 credits; target 9.0 over 35 credits → 315 points → need 180/20 = 9
    expect(requiredSgpa(grades, 9, 20, 10)).toBeCloseTo(9, 10);
  });

  it('returns null when the target is impossible, and never a negative SGPA', () => {
    expect(requiredSgpa(grades, 9.9, 4, 10)).toBeNull();
    expect(requiredSgpa(grades, 9, 0, 10)).toBeNull();
    expect(requiredSgpa(grades, 1, 20, 10)).toBe(0);
  });

  it('converts CGPA to a percentage (× 9.5)', () => {
    expect(cgpaToPercentage(8)).toBe(76);
  });
});

describe('timetable', () => {
  const s = (day: number, start: string, end: string): ClassSession => ({
    id: `${day}${start}`,
    courseId: 'c1',
    day,
    start,
    end,
    kind: 'lecture',
  });

  it('numbers days from Monday = 1 to Sunday = 7', () => {
    expect(isoDay(new Date(2026, 11, 7))).toBe(1); // Monday 7 Dec 2026
    expect(isoDay(new Date(2026, 11, 13))).toBe(7); // Sunday
  });

  it('formats times as 12-hour clock', () => {
    expect(formatTime('00:05')).toBe('12:05 AM');
    expect(formatTime('09:00')).toBe('9:00 AM');
    expect(formatTime('12:30')).toBe('12:30 PM');
    expect(formatTime('23:59')).toBe('11:59 PM');
  });

  it('finds the ongoing and next class today', () => {
    const monday1030 = new Date(2026, 11, 7, 10, 30);
    const sessions = [s(1, '11:15', '12:15'), s(1, '09:00', '10:00'), s(1, '10:15', '11:15'), s(2, '10:00', '11:00')];
    const t = todaysClasses(sessions, monday1030);
    expect(t.today.map(x => x.start)).toEqual(['09:00', '10:15', '11:15']);
    expect(t.ongoing?.start).toBe('10:15');
    expect(t.next?.start).toBe('11:15');
    expect(t.done.map(x => x.start)).toEqual(['09:00']);
  });

  it('detects overlapping classes on the same day only', () => {
    expect(sessionsOverlap(s(1, '09:00', '10:00'), s(1, '09:30', '10:30'))).toBe(true);
    expect(sessionsOverlap(s(1, '09:00', '10:00'), s(1, '10:00', '11:00'))).toBe(false);
    expect(sessionsOverlap(s(1, '09:00', '10:00'), s(2, '09:00', '10:00'))).toBe(false);
  });
});

describe('tasks', () => {
  const now = new Date(2026, 11, 2, 12, 0);
  const at = (days: number, hours = 0) => new Date(now.getTime() + days * 86_400_000 + hours * 3_600_000).toISOString();

  it.each([
    [{ dueAt: at(-1), status: 'todo' as const }, 'overdue'],
    [{ dueAt: at(0, 5), status: 'doing' as const }, 'today'],
    [{ dueAt: at(3), status: 'todo' as const }, 'week'],
    [{ dueAt: at(10), status: 'todo' as const }, 'later'],
    [{ dueAt: at(-5), status: 'done' as const }, 'done'],
  ])('%o is in group %s', (task, group) => {
    expect(taskGroup(task, now)).toBe(group);
  });

  it('describes due dates in words', () => {
    expect(relativeDue(at(0, 0.5), now)).toBe('in 30 minutes');
    expect(relativeDue(at(0, 5), now)).toBe('in 5 hours');
    expect(relativeDue(at(3), now)).toBe('in 3 days');
    expect(relativeDue(at(-1, -1), now)).toBe('25 hours ago');
    expect(relativeDue(at(0, 0.01), now)).toBe('in 1 minute');
  });
});
