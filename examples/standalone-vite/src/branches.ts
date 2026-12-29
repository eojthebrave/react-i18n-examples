// Invented data. In a real app this would come from a database or a service.
//
// This file marks the edge of what the translation files cover. Text that
// developers wrote in the code is app text: it is wrapped in t() and
// translated. Text that comes from data is not. Branch names are data: they
// are not in the translation files and stay as written in every language.
//
// A real app usually shows more data text than this one: descriptions,
// addresses, messages from another service. None of it is reached by this
// approach, and somebody has to decide what happens to it. Listing it is
// step 12 of ../../docs/convert-an-app.md
//
// The day codes below are not text either. They are fixed ids used in the
// address (?day=sat) and as keys into each branch's hours. What the visitor
// reads is made by dayName() at the bottom.
export const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

type Hours = Record<string, [string, string]>;
export type Branch = { id: string; name: string; hours: Hours };

const weekdays = (opens: string, closes: string): Hours => ({
  mon: [opens, closes],
  tue: [opens, closes],
  wed: [opens, closes],
  thu: [opens, closes],
  fri: [opens, closes],
});

export const BRANCHES: Branch[] = [
  { id: 'elm', name: 'Elm Street Branch', hours: { ...weekdays('09:00', '18:00'), sat: ['10:00', '16:00'], sun: ['12:00', '16:00'] } },
  { id: 'riverside', name: 'Riverside Branch', hours: { ...weekdays('09:00', '17:00'), sat: ['10:00', '14:00'] } },
  { id: 'hilltop', name: 'Hilltop Branch', hours: { ...weekdays('10:00', '19:00'), sat: ['10:00', '14:00'] } },
  { id: 'harbor', name: 'Harbor Branch', hours: weekdays('09:00', '17:00') },
  { id: 'market', name: 'Market Square Branch', hours: weekdays('08:00', '16:00') },
];

export const openCount = (day: string) => BRANCHES.filter((b) => b.hours[day]).length;

// The day's name in the visitor's language, from the browser rather than from
// a translated list. Intl is built into every current browser, and already
// knows day names, month names and date and number formats for each
// language. Using it means seven fewer strings to translate, and no chance
// of a translator and the browser disagreeing.
//
// How it works: 1 January 2024 was a Monday, so adding the day's position
// in DAYS gives a date that falls on that weekday. Only its name is used.
export const dayName = (day: string, lang: string) =>
  new Intl.DateTimeFormat(lang, { weekday: 'long', timeZone: 'UTC' }).format(
    new Date(Date.UTC(2024, 0, 1 + DAYS.indexOf(day)))
  );
