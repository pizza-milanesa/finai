export type Category = 
  | 'Alimentación'
  | 'Transporte'
  | 'Vivienda'
  | 'Entretenimiento'
  | 'Salud'
  | 'Compras'
  | 'Educación'
  | 'Otros';

export interface Expense {
  id: string;
  merchant: string;
  amount: number;
  date: string; // ISO string
  category: Category;
  description?: string;
  receiptUrl?: string; // Base64 or URL
}

export interface FinancialInsight {
  title: string;
  message: string;
  type: 'warning' | 'success' | 'info';
}

export interface ChartDataPoint {
  name: string;
  value: number;
  color: string;
}
