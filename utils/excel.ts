import * as XLSX from 'xlsx';

export interface ExtractedData {
  avgDailyUsage: number;
  avgLeadTime: number;
  suggestedSafetyStock: number;
  recordCount: number;
}

const EXCEL_DATE_OFFSET = 25569; // Days between 1900-01-01 and 1970-01-01

// Helper to convert Excel serial date to JS Date
const excelDateToJSDate = (serial: number): Date => {
  return new Date((serial - EXCEL_DATE_OFFSET) * 86400 * 1000);
};

const parseDate = (value: any): Date | null => {
  if (value instanceof Date) return value;
  if (typeof value === 'number') return excelDateToJSDate(value);
  if (typeof value === 'string') {
    // Try standard date parsing
    const d = new Date(value);
    return isNaN(d.getTime()) ? null : d;
  }
  return null;
};

const normalizeType = (type: any): string => {
  if (!type) return '';
  return String(type).trim().toLowerCase();
};

export const parseInventoryExcel = async (file: File): Promise<ExtractedData> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary', cellDates: true });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        // Convert to JSON (header: 1 gives us an array of arrays)
        const jsonData: any[] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

        // Remove header row and filter empty rows
        if (jsonData.length < 2) {
            throw new Error("El archivo parece estar vacío o solo tiene encabezados.");
        }

        const rows = jsonData.slice(1).filter(r => r.length > 0);
        
        // Structures for calculation
        const leadTimes: number[] = [];
        const dailyUsageMap = new Map<string, number>();
        let minDate: number = Infinity;
        let maxDate: number = -Infinity;
        let validRows = 0;

        // Process rows
        rows.forEach((row) => {
          // Expected Columns:
          // A[0]: Fecha Movimiento (Required)
          // B[1]: Tipo (Entrada/Salida) (Required)
          // C[2]: Cantidad (Required)
          // D[3]: Fecha Pedido (Optional, for Lead Time)
          // E[4]: Fecha Ingreso Almacén (Optional, for Lead Time)
          // F[5]: Stock (Optional, ignored for calculation)

          const moveDate = parseDate(row[0]);
          const type = normalizeType(row[1]);
          const quantity = Number(row[2]);
          
          if (!moveDate || isNaN(moveDate.getTime()) || isNaN(quantity)) {
             return; // Skip invalid rows
          }

          validRows++;
          const moveTime = moveDate.getTime();
          if (moveTime < minDate) minDate = moveTime;
          if (moveTime > maxDate) maxDate = moveTime;

          // LOGIC: OUTFLOW (Usage/Sales)
          if (['salida', 'venta', 'consumo', 'baja', 'out'].some(k => type.includes(k))) {
             const dateKey = moveDate.toISOString().split('T')[0];
             const current = dailyUsageMap.get(dateKey) || 0;
             dailyUsageMap.set(dateKey, current + quantity);
          }

          // LOGIC: INFLOW (Lead Time Calculation)
          if (['entrada', 'compra', 'recepción', 'recepcion', 'ingreso', 'in'].some(k => type.includes(k))) {
             const orderDate = parseDate(row[3]);
             const receiptDate = parseDate(row[4]); // Often same as moveDate, but explicit column preferred

             if (orderDate && receiptDate) {
                 const diffTime = Math.abs(receiptDate.getTime() - orderDate.getTime());
                 const leadTimeDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                 // Sanity check: Lead time shouldn't be negative, though date errors happen
                 if (leadTimeDays >= 0) {
                     leadTimes.push(leadTimeDays);
                 }
             }
          }
        });

        if (validRows === 0) {
            throw new Error("No se encontraron registros válidos. Verifique el formato de fechas.");
        }

        // --- CALCULATE USAGE METRICS ---
        // Determine total days in range to calculate true average daily usage
        // If only 1 day exists, use 1.
        let totalDaysInRange = 1;
        if (minDate !== Infinity && maxDate !== -Infinity) {
            const diffTime = Math.abs(maxDate - minDate);
            totalDaysInRange = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; 
        }

        let totalUsage = 0;
        let maxDailyUsage = 0;
        
        dailyUsageMap.forEach((qty) => {
            totalUsage += qty;
            if (qty > maxDailyUsage) maxDailyUsage = qty;
        });

        // Use total usage over the entire time span, not just days with activity, 
        // assuming the business runs every day in that span.
        // Fallback: If map is empty (only inflows), default to 0.
        const avgDailyUsage = totalUsage > 0 ? (totalUsage / totalDaysInRange) : 0;


        // --- CALCULATE LEAD TIME METRICS ---
        let avgLeadTime = 0;
        let maxLeadTime = 0;

        if (leadTimes.length > 0) {
            const totalLT = leadTimes.reduce((a, b) => a + b, 0);
            avgLeadTime = totalLT / leadTimes.length;
            maxLeadTime = Math.max(...leadTimes);
        } else {
            // Default if no lead time data found
            avgLeadTime = 0;
            maxLeadTime = 0;
        }

        // --- SAFETY STOCK FORMULA ---
        // (Max Lead Time * Max Daily Usage) - (Avg Lead Time * Avg Daily Usage)
        let suggestedSafetyStock = (maxLeadTime * maxDailyUsage) - (avgLeadTime * avgDailyUsage);
        
        resolve({
          avgDailyUsage: Number(avgDailyUsage.toFixed(1)),
          avgLeadTime: Math.ceil(avgLeadTime),
          suggestedSafetyStock: Math.max(0, Math.ceil(suggestedSafetyStock)),
          recordCount: validRows
        });

      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = (error) => reject(error);
    reader.readAsBinaryString(file);
  });
};