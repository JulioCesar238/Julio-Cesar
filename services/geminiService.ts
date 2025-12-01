import { GoogleGenAI } from "@google/genai";
import { InventoryParams } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeInventoryStrategy = async (params: InventoryParams, rop: number): Promise<string> => {
  try {
    const prompt = `
      Actúa como un consultor experto en cadena de suministro y logística.
      Analiza los siguientes datos de inventario para un producto específico:
      
      - Consumo Diario Promedio: ${params.avgDailyUsage} unidades/día
      - Tiempo de Entrega (Lead Time): ${params.leadTime} días
      - Stock de Seguridad Actual: ${params.safetyStock} unidades
      - Punto de Reorden Calculado (ROP): ${rop} unidades
      
      Proporciona 3 recomendaciones estratégicas, breves y de alto impacto (máximo 50 palabras por punto) enfocadas en:
      1. Optimización de flujo de caja.
      2. Riesgo de desabastecimiento (stockout).
      3. Sugerencia de mejora operativa.

      Responde en formato Markdown, usando bullet points. Mantén un tono profesional y directo.
      Si el stock de seguridad parece muy bajo para el tiempo de entrega, adviértelo.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 } // Low latency for UI responsiveness
      }
    });

    return response.text || "No se pudo generar el análisis en este momento.";
  } catch (error) {
    console.error("Error fetching Gemini analysis:", error);
    throw new Error("Hubo un error al conectar con el asistente inteligente.");
  }
};