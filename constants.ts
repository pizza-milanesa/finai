import { Category } from './types';

export const CATEGORIES: Category[] = [
  'Alimentación',
  'Transporte',
  'Vivienda',
  'Entretenimiento',
  'Salud',
  'Compras',
  'Educación',
  'Otros'
];

export const CATEGORY_COLORS: Record<Category, string> = {
  'Alimentación': '#ef4444', // Red
  'Transporte': '#f97316', // Orange
  'Vivienda': '#3b82f6', // Blue
  'Entretenimiento': '#8b5cf6', // Violet
  'Salud': '#10b981', // Emerald
  'Compras': '#ec4899', // Pink
  'Educación': '#eab308', // Yellow
  'Otros': '#64748b' // Slate
};

export const MOCK_EXPENSES = []; // Start empty or add mock data if needed
