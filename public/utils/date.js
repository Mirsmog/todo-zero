const TIME_UNITS = {
  MILLISECONDS_PER_MINUTE: 60000,
  MILLISECONDS_PER_HOUR: 3600000,
  MILLISECONDS_PER_DAY: 86400000,
  DAYS_PER_WEEK: 7,
};

function parseDatabaseDate(dateString) {
  if (!dateString) {
    return new Date();
  }
  
  if (dateString.includes('T') && dateString.includes('Z')) {
    return new Date(dateString);
  }
  
  if (dateString.includes(' ')) {
    return new Date(dateString + 'Z');
  }
  
  return new Date(dateString);
}

export function formatRelativeDate(dateString) {
  if (!dateString) {
    return 'недавно';
  }
  
  const date = parseDatabaseDate(dateString);
  const now = new Date();
  
  if (isNaN(date.getTime())) {
    return 'недавно';
  }
  
  const timeDifference = now.getTime() - date.getTime();
  
  if (timeDifference < 0) {
    const hoursDiff = Math.abs(timeDifference / TIME_UNITS.MILLISECONDS_PER_HOUR);
    
    if (hoursDiff < 1) {
      return 'только что';
    }
    
    return formatAbsoluteDate(date, now);
  }
  
  const minutes = Math.floor(timeDifference / TIME_UNITS.MILLISECONDS_PER_MINUTE);
  const hours = Math.floor(timeDifference / TIME_UNITS.MILLISECONDS_PER_HOUR);
  const days = Math.floor(timeDifference / TIME_UNITS.MILLISECONDS_PER_DAY);
  
  if (minutes < 1) {
    return 'только что';
  }
  
  if (minutes < 60) {
    return `${minutes} мин. назад`;
  }
  
  if (hours < 24) {
    return `${hours} ч. назад`;
  }
  
  if (days < TIME_UNITS.DAYS_PER_WEEK) {
    return `${days} дн. назад`;
  }
  
  return formatAbsoluteDate(date, now);
}

function formatAbsoluteDate(date, now) {
  const isToday = date.toDateString() === now.toDateString();
  const isThisYear = date.getFullYear() === now.getFullYear();
  
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const timeStr = `${hours}:${minutes}`;
  
  if (isToday) {
    return timeStr;
  }
  
  if (isThisYear) {
    const dateStr = date.toLocaleDateString('ru-RU', { 
      day: 'numeric', 
      month: 'short'
    });
    return `${dateStr}, ${timeStr}`;
  }
  
  const dateStr = date.toLocaleDateString('ru-RU', { 
    day: 'numeric', 
    month: 'short', 
    year: 'numeric'
  });
  return `${dateStr}, ${timeStr}`;
}

