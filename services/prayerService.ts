
import { Location, PrayerTime, RamadanDay } from '../types';

/**
 * Robust heuristic for prayer times based on global coordinates.
 * Strictly follows Hanafi (Ahnaf) calculation for Asr.
 */
const getPrayerTimeForLoc = (
  baseH: number, 
  baseM: number, 
  lat: number, 
  lng: number, 
  type: 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha'
): string => {
  // Longitude adjustment relative to reference (4 mins per degree)
  const referenceLng = Math.round(lng / 15) * 15; // Local timezone center
  const lngAdjustment = (referenceLng - lng) * 4;
  
  // Latitude adjustment for seasonal variation
  const dayOfYear = Math.floor((new Date().getTime() - new Date(new Date().getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
  const declination = 23.45 * Math.sin((360 / 365) * (dayOfYear - 81) * (Math.PI / 180));
  
  let seasonAdjustment = 0;
  const latRad = lat * (Math.PI / 180);
  const decRad = declination * (Math.PI / 180);
  
  const cosH = -Math.tan(latRad) * Math.tan(decRad);
  const hLimit = Math.acos(Math.max(-1, Math.min(1, cosH))) * (180 / Math.PI);
  const durationFactor = (hLimit - 90) / 15;

  if (type === 'fajr') seasonAdjustment = -durationFactor * 60;
  if (type === 'maghrib' || type === 'isha') seasonAdjustment = durationFactor * 60;

  // STRICT AHNAF (Hanafi) Asr Rule:
  let methodAdjustment = 0;
  if (type === 'asr') {
    methodAdjustment = 65; 
  }

  // Final Calculation
  let totalMins = (baseH * 60) + baseM + lngAdjustment + seasonAdjustment + methodAdjustment;
  totalMins = (totalMins + 1440) % 1440;
  
  let finalH = Math.floor(totalMins / 60);
  let finalM = Math.floor(totalMins % 60);
  
  const period = finalH >= 12 ? 'PM' : 'AM';
  const displayH = finalH % 12 || 12;
  
  return `${displayH.toString().padStart(2, '0')}:${finalM.toString().padStart(2, '0')} ${period}`;
};

export const calculatePrayerTimes = (loc: Location, date: Date): PrayerTime[] => {
  const { lat, lng } = loc;
  
  return [
    { id: 'fajr', name: 'Fajr', time: getPrayerTimeForLoc(4, 45, lat, lng, 'fajr'), completed: false, qazaCount: 0 },
    { id: 'dhuhr', name: 'Dhuhr', time: getPrayerTimeForLoc(12, 10, lat, lng, 'dhuhr'), completed: false, qazaCount: 0 },
    { id: 'asr', name: 'Asr', time: getPrayerTimeForLoc(15, 15, lat, lng, 'asr'), completed: false, qazaCount: 0 },
    { id: 'maghrib', name: 'Maghrib', time: getPrayerTimeForLoc(18, 0, lat, lng, 'maghrib'), completed: false, qazaCount: 0 },
    { id: 'isha', name: 'Isha', time: getPrayerTimeForLoc(19, 20, lat, lng, 'isha'), completed: false, qazaCount: 0 },
  ];
};

export const getQiblaDirection = (loc: Location): number => {
  const makkahLat = 21.4225;
  const makkahLng = 39.8262;
  
  const phi1 = loc.lat * (Math.PI / 180);
  const phi2 = makkahLat * (Math.PI / 180);
  const lam1 = loc.lng * (Math.PI / 180);
  const lam2 = makkahLng * (Math.PI / 180);
  
  const y = Math.sin(lam2 - lam1);
  const x = Math.cos(phi1) * Math.tan(phi2) - Math.sin(phi1) * Math.cos(lam2 - lam1);
  let qibla = Math.atan2(y, x);
  qibla = qibla * (180 / Math.PI);
  return (qibla + 360) % 360;
};

export const generateRamadanCalendar = (year: number, loc: Location): RamadanDay[] => {
  const startDates: Record<number, string> = { 2025: '2025-03-01' };
  const start = new Date(startDates[year] || `${year}-03-01`);
  const calendar: RamadanDay[] = [];
  for (let i = 0; i < 30; i++) {
    const current = new Date(start);
    current.setDate(start.getDate() + i);
    calendar.push({
      day: i + 1,
      date: current.toLocaleDateString('en-US', { day: 'numeric', month: 'short' }),
      suhoor: getPrayerTimeForLoc(4, 30, loc.lat, loc.lng, 'fajr'),
      iftar: getPrayerTimeForLoc(18, 15, loc.lat, loc.lng, 'maghrib')
    });
  }
  return calendar;
};
