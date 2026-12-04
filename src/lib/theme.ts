import type { ThemeKey } from '../types';

export interface ThemeColors {
  label: string;
  bg: string;
  border: string;
  /** Darker text color used for Homeroom and chips. */
  accent: string;
}

export const THEMES: Record<ThemeKey, ThemeColors> = {
  green: { label: 'Green', bg: '#EEF8EE', border: '#86C786', accent: '#2E7D32' },
  pink: { label: 'Pink', bg: '#FCF0F9', border: '#D799C8', accent: '#9B3D86' },
  peach: { label: 'Peach', bg: '#FFF6EA', border: '#E6B980', accent: '#A3621A' },
  rose: { label: 'Rose', bg: '#FDEEEF', border: '#E5989B', accent: '#B5404A' },
};

export const THEME_KEYS = Object.keys(THEMES) as ThemeKey[];
