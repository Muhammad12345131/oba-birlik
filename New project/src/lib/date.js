export const isSameCalendarDay = (date, compareTo = new Date()) =>
  date.getDate() === compareTo.getDate() &&
  date.getMonth() === compareTo.getMonth() &&
  date.getFullYear() === compareTo.getFullYear();
