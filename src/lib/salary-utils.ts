import { startOfMonth, endOfMonth, eachDayOfInterval, isTuesday, format } from 'date-fns';

export interface AttendanceRecord {
    date: string;
    status: 'present' | 'half' | 'absent' | 'holiday';
}

/**
 * Calculates current month's salary based on attendance records.
 * Default working logic: 26 days (excluding Sundays or holidays).
 */
export const calculateMonthlySalary = (baseSalary: number = 30000, records: any[] = []) => {
    const today = new Date();
    const start = startOfMonth(today);
    const end = endOfMonth(today);

    // Total days in interval
    const totalDaysInMonth = eachDayOfInterval({ start, end });

    // Business rule: Tuesday is a holiday (based on previous requirements)
    const holidays = totalDaysInMonth.filter(day => isTuesday(day)).length;
    const workingDaysInMonth = totalDaysInMonth.length - holidays;

    const presentDays = records.filter(r => r.status?.toLowerCase() === 'present').length;
    const halfDays = records.filter(r => r.status?.toLowerCase() === 'half' || r.status?.toLowerCase() === 'half-day').length;

    const dailyRate = baseSalary / (workingDaysInMonth || 26);
    const payableDays = presentDays + (halfDays * 0.5);
    const finalSalary = payableDays * dailyRate;

    return {
        totalDays: totalDaysInMonth.length,
        workingDays: workingDaysInMonth,
        presentDays: presentDays,
        halfDays: halfDays,
        finalSalary: Math.round(finalSalary),
        payableDays: payableDays
    };
};
