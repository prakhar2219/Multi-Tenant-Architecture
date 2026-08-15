export const getAvatarStyles = (index) => {
  const stylesColors = [
    { bg: '#E6F7F5', text: '#00a896' },
    { bg: '#F3E8FF', text: '#A855F7' },
    { bg: '#E0F2FE', text: '#0284C7' },
    { bg: '#FEE2E2', text: '#EF4444' },
    { bg: '#FEF3C7', text: '#D97706' }
  ];
  return stylesColors[index % stylesColors.length];
};

export const getNotificationGroupHeader = (dateStr) => {
  try {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return "Today";
    } else if (date.toDateString() === yesterday.toDateString()) {
      return "Yesterday";
    } else {
      return date.toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });
    }
  } catch (e) {
    return "Earlier";
  }
};

export const formatNotificationTime = (dateStr) => {
  try {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
    
    const timeStr = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true });

    if (date.toDateString() === today.toDateString()) {
      return timeStr;
    } else if (date.toDateString() === yesterday.toDateString()) {
      return `Yesterday, ${timeStr}`;
    } else {
      return `${date.toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' })}, ${timeStr}`;
    }
  } catch (e) {
    return "";
  }
};

export const initializeEmergencyContacts = (userData) => {
  if (!userData) return userData;
  const processed = { ...userData, id: userData._id || userData.id };
  if (!processed.emergencyContacts || processed.emergencyContacts.length === 0) {
    processed.emergencyContacts = [
      {
        name: 'Rohit Gupta',
        phone: '+91 98765 43211',
        relationship: 'Brother',
        email: 'rohit.gupta@email.com',
        address: 'MG Road, Sector 45, Gurugram, Haryana 122003',
        isPrimary: true
      },
      {
        name: 'Anita Sharma',
        phone: '+91 98123 45678',
        relationship: 'Sister',
        email: 'anita.sharma@email.com',
        address: 'DLF Phase 4, Gurugram, Haryana 122009',
        isPrimary: false
      },
      {
        name: 'Vikram Singh',
        phone: '+91 98710 11223',
        relationship: 'Father',
        email: 'vikram.singh@email.com',
        address: 'DLF Phase 4, Gurugram, Haryana 122001',
        isPrimary: false
      }
    ];
  }
  return processed;
};

export const parseDob = (dob) => {
  if (!dob) return null;
  const clean = dob.trim();
  
  // 1. Check YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) {
    return new Date(clean);
  }
  
  // 2. Check DD / MM / YYYY (with potential spaces around slashes)
  if (/^\d{1,2}\s*\/\s*\d{1,2}\s*\/\s*\d{4}$/.test(clean)) {
    const parts = clean.split('/').map(p => parseInt(p.trim(), 10));
    const day = parts[0];
    const month = parts[1] - 1; // 0-indexed month
    const year = parts[2];
    return new Date(year, month, day);
  }
  
  // 3. Check DD MMM YYYY (e.g., "22 Nov 2003" or "22 November 2003")
  const months = {
    jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
    january: 0, february: 1, march: 2, april: 3, june: 5, july: 6, august: 7, september: 8, october: 9, november: 10, december: 11
  };
  
  const m = clean.match(/^(\d{1,2})\s+([a-zA-Z]+)\s+(\d{4})$/);
  if (m) {
    const day = parseInt(m[1], 10);
    const monthStr = m[2].toLowerCase();
    const year = parseInt(m[3], 10);
    if (months[monthStr] !== undefined) {
      return new Date(year, months[monthStr], day);
    }
  }

  // Fallback to default Date constructor
  return new Date(clean);
};

export const getAge = (dob) => {
  if (!dob) return '';
  try {
    const birthDate = parseDob(dob);
    if (!birthDate || isNaN(birthDate.getTime())) return '';
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age + ' Yrs';
  } catch (e) {
    return '';
  }
};

export const getGreetingText = () => {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) {
    return 'Good Morning,';
  } else if (hour >= 12 && hour < 17) {
    return 'Good Afternoon,';
  } else if (hour >= 17 && hour < 21) {
    return 'Good Evening,';
  } else {
    return 'Good Night,';
  }
};

