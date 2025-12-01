export interface InventoryParams {
  avgDailyUsage: number;
  leadTime: number; // in days
  safetyStock: number;
}

export interface CalculationResult {
  rop: number; // Reorder Point
  stockoutRisk: string;
}

export interface ChartDataPoint {
  day: number;
  stockLevel: number;
  isReorderTriggered: boolean;
}

export enum AnalysisStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}