// Invented data. In a real app this would come from a database or a service.
// Branch names are data, not app text: they are not in the translation files
// and stay as written in every language.
export const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

const weekdays = (opens, closes) => ({
  mon: [opens, closes],
  tue: [opens, closes],
  wed: [opens, closes],
  thu: [opens, closes],
  fri: [opens, closes],
});

export const BRANCHES = [
  { id: 'elm', name: 'Elm Street Branch', hours: { ...weekdays('09:00', '18:00'), sat: ['10:00', '16:00'], sun: ['12:00', '16:00'] } },
  { id: 'riverside', name: 'Riverside Branch', hours: { ...weekdays('09:00', '17:00'), sat: ['10:00', '14:00'] } },
  { id: 'hilltop', name: 'Hilltop Branch', hours: { ...weekdays('10:00', '19:00'), sat: ['10:00', '14:00'] } },
  { id: 'harbor', name: 'Harbor Branch', hours: weekdays('09:00', '17:00') },
  { id: 'market', name: 'Market Square Branch', hours: weekdays('08:00', '16:00') },
];

export const isDay = value => DAYS.includes(value);

export const openCount = day => BRANCHES.filter(b => b.hours[day]).length;

// The day's name in the visitor's language, from the JavaScript runtime
// rather than from a translated list. 1 January 2024 was a Monday.
export function dayName(day, lang) {
  const date = new Date(Date.UTC(2024, 0, 1 + DAYS.indexOf(day)));
  return new Intl.DateTimeFormat(lang, { weekday: 'long', timeZone: 'UTC' }).format(date);
}
