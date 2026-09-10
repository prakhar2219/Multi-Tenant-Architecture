// Helper utilities for Receptionist Appointment Pages

export const AVATAR_COLORS = [
  { bg: '#FEE2E2', color: '#DC2626' }, // Coral
  { bg: '#F3E8FF', color: '#7E22CE' }, // Purple
  { bg: '#FEF3C7', color: '#D97706' }, // Amber
  { bg: '#CCFBF1', color: '#0D9488' }, // Teal
  { bg: '#DBEAFE', color: '#1D4ED8' }, // Blue
  { bg: '#FCE7F3', color: '#BE185D' }, // Pink
  { bg: '#DCFCE7', color: '#15803D' }, // Green
  { bg: '#E0E7FF', color: '#4338CA' }  // Indigo
];

export function getInitials(name) {
  if (!name) return 'PT';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function getAvatarColor(name) {
  let hash = 0;
  for (let i = 0; i < (name || '').length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % AVATAR_COLORS.length;
  return AVATAR_COLORS[index];
}

export function formatTime12h(timeStr) {
  if (!timeStr) return '--:--';
  if (timeStr.includes('AM') || timeStr.includes('PM')) return timeStr;
  
  const parts = timeStr.split(':');
  if (parts.length < 2) return timeStr;
  let hours = parseInt(parts[0], 10);
  const minutes = parts[1].padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${hours.toString().padStart(2, '0')}:${minutes} ${ampm}`;
}

export function formatDateLabel(dateObj) {
  if (!dateObj) return '';
  const d = new Date(dateObj);
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

export function isSameDay(date1, date2) {
  if (!date1 || !date2) return false;
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
}

// Get 7 days (Monday to Sunday) containing targetDate
export function getWeekDates(targetDate) {
  const d = new Date(targetDate);
  const day = d.getDay(); // 0 is Sun, 1 is Mon
  const diffToMon = day === 0 ? -6 : 1 - day;
  
  const monday = new Date(d);
  monday.setDate(d.getDate() + diffToMon);
  monday.setHours(0, 0, 0, 0);

  const days = [];
  for (let i = 0; i < 7; i++) {
    const next = new Date(monday);
    next.setDate(monday.getDate() + i);
    days.push(next);
  }
  return days;
}

// Get 42-day matrix (Sunday through Saturday) for monthly calendar
export function getMonthMatrix(year, month) {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  
  const startDate = new Date(firstDay);
  startDate.setDate(1 - firstDay.getDay()); // backtrack to Sunday
  
  const weeks = [];
  let currentDay = new Date(startDate);
  
  for (let w = 0; w < 6; w++) {
    const week = [];
    for (let d = 0; d < 7; d++) {
      week.push(new Date(currentDay));
      currentDay.setDate(currentDay.getDate() + 1);
    }
    weeks.push(week);
    // If we've passed the last day of month and finished the week, we can stop
    if (currentDay > lastDay && w >= 4) break;
  }
  return weeks;
}

export const STATUS_CONFIG = {
  'Confirmed': {
    bg: '#F0FDFA',
    color: '#0F766E',
    border: '#99F6E4',
    dot: '#0D9488',
    label: 'Confirmed'
  },
  'Checked In': {
    bg: '#EFF6FF',
    color: '#1D4ED8',
    border: '#BFDBFE',
    dot: '#2563EB',
    label: 'Checked In'
  },
  'Completed': {
    bg: '#ECFDF5',
    color: '#047857',
    border: '#A7F3D0',
    dot: '#10B981',
    label: 'Completed'
  },
  'Cancelled': {
    bg: '#FFF1F2',
    color: '#BE123C',
    border: '#FECDD3',
    dot: '#F43F5E',
    label: 'Cancelled'
  },
  'Pending': {
    bg: '#FEF3C7',
    color: '#B45309',
    border: '#FDE68A',
    dot: '#F59E0B',
    label: 'Pending'
  },
  'Rescheduled': {
    bg: '#F3E8FF',
    color: '#7E22CE',
    border: '#E9D5FF',
    dot: '#A855F7',
    label: 'Rescheduled'
  }
};
