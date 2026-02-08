
export type TabType = 'home' | 'routine' | 'library' | 'qibla' | 'tasbih' | 'settings' | 'ramadan';

export interface Location {
  lat: number;
  lng: number;
}

export interface Muezzin {
  id: string;
  name: string;
  sub: string;
  img: string;
  audioUrl?: string;
}

export interface PrayerTime {
  id: string;
  name: string;
  time: string;
  completed: boolean;
  sunnahCompleted?: boolean;
  jamaatCompleted?: boolean;
  isJamaat?: boolean;
  isSunnah?: boolean;
  qaza?: boolean;
  qazaCount: number;
  alarmEnabled?: boolean;
}

export interface Habit {
  id: string;
  key: string;
  label: string;
  xp: number;
  completed: boolean;
  isCustom?: boolean;
  category: 'spiritual' | 'social' | 'personal' | 'custom';
}

export interface Verse {
  number: number;
  text: string;
  translation: string;
  surahId?: number;
  audioUrl?: string;
}

export interface Surah {
  id: number;
  name_en: string;
  name_ar: string;
  verses_count?: number;
  revelation_type?: string;
}

export interface Juz {
  id: number;
  name_en: string;
  name_ar: string;
  start_surah: string;
}

export interface Hadith {
  source: string;
  number: number;
  text: string;
  tags: string[];
}

export interface Level {
  level: number;
  title: string;
  minXP: number;
}

export interface Badge {
  id: string;
  icon: string;
  title: string;
  description: string;
  unlocked: boolean;
  color: string;
}

export interface TasbihSession {
  count: number;
  target: number;
  phrase: string;
  history: Record<string, number>;
  soundEnabled?: boolean;
  vibrationIntensity?: 'off' | 'soft' | 'hard';
  autoNext?: boolean;
}

export interface RamadanDay {
  day: number;
  date: string;
  suhoor: string;
  iftar: string;
}

export interface RamadanSettings {
  suhoorAlarm: boolean;
  iftarAlarm: boolean;
  suhoorOffset: number;
  iftarOffset: number;
}
