// seasons.js — the four-season calendar, always visible in the HUD.

export const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#7dd8a6', dark: '#2e7d52', icon: '🌸', days: 7,
    blurb: 'Daisies & tulips bloom fastest.' },
  { id: 'summer', name: 'Summer', color: '#ffd93d', dark: '#b8860b', icon: '☀️', days: 7,
    blurb: 'Sunflowers & lavender love the sun.' },
  { id: 'autumn', name: 'Autumn', color: '#ff9f1c', dark: '#9c4a00', icon: '🍂', days: 7,
    blurb: 'Roses & chrysanthemums rule.' },
  { id: 'winter', name: 'Winter', color: '#a8d8ea', dark: '#3a6ea5', icon: '❄️', days: 7,
    blurb: 'Snowbells & moonblooms brave the cold.' },
];

export const DAYS_PER_SEASON = 7;
export const TOTAL_DAYS = 28;

export function seasonIndexForDay(day) {
  return Math.floor((day - 1) / DAYS_PER_SEASON) % 4;
}

export function seasonForDay(day) {
  return SEASONS[seasonIndexForDay(day)];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function seasonById(id) {
  return SEASONS.find((s) => s.id === id) || SEASONS[0];
}
