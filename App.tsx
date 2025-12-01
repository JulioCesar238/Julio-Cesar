import React, { useState, useEffect } from 'react';
import { 
  Package, 
  Clock, 
  ShieldAlert, 
  TrendingDown, 
  RefreshCw, 
  BrainCircuit, 
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { InventoryParams, AnalysisStatus } from './types';
import { InventoryChart } from './components/InventoryChart';
import { InfoCard } from './components/InfoCard';
import { DataImporter } from './components/DataImporter';
import { ExtractedData } from './utils/excel';
import { analyzeInventoryStrategy } from './services/geminiService';
import ReactMarkdown from 'react-markdown';

const App: React.FC = () => {
  // State
  const [params, setParams] = useState<InventoryParams>({
    avgDailyUsage: 50,
    leadTime: 10,
    safetyStock: 100
  });

  const [rop, setRop] = useState<number>(0);
  const [analysis, setAnalysis] = useState<string>("");
  const [analysisStatus, setAnalysisStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);

  // Calculation Effect
  useEffect(() => {
    // Formula: (Avg Daily Usage * Lead Time) + Safety Stock
    const demandDuringLeadTime = params.avgDailyUsage * params.leadTime;
    const calculatedRop = demandDuringLeadTime + params.safetyStock;
    setRop(calculatedRop);
    
    // Reset analysis when inputs change significantly to avoid stale data
    if (analysisStatus === AnalysisStatus.SUCCESS) {
        setAnalysisStatus(AnalysisStatus.IDLE);
        setAnalysis("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.avgDailyUsage, params.leadTime, params.safetyStock]);

  // Handlers
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setParams(prev => ({
      ...prev,
      [name]: Math.max(0, Number(value))
    }));
  };

  const handleDataLoaded = (data: ExtractedData) => {
    setParams({
        avgDailyUsage: data.avgDailyUsage,
        leadTime: data.avgLeadTime,
        safetyStock: data.suggestedSafetyStock
    });
  };

  const handleAnalyze = async () => {
    setAnalysisStatus(AnalysisStatus.LOADING);
    try {
      const result = await analyzeInventoryStrategy(params, rop);
      setAnalysis(result);
      setAnalysisStatus(AnalysisStatus.SUCCESS);
    } catch (error) {
      setAnalysisStatus(AnalysisStatus.ERROR);
    }
  };

  return (
    <div className="min-h-screen bg-dark-900 text-slate-100 p-4 md:p-8 font-sans selection:bg-brand-500 selection:text-white">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-brand-400 to-purple-400 bg-clip-text text-transparent flex items-center gap-3">
              <Package className="text-brand-500" size={40} />
              ROP Master
            </h1>
            <p className="text-slate-400 mt-2 text-lg">Sistema avanzado de cálculo de punto de reorden</p>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-500 bg-dark-800 px-4 py-2 rounded-full border border-slate-700">
             <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
             Sistema Operativo
          </div>
        </header>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Inputs & Controls (4 columns) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Import Section */}
            <DataImporter onDataLoaded={handleDataLoaded} />

            <div className="bg-dark-800 p-6 rounded-2xl border border-slate-700 shadow-xl">
              <h2 className="text-xl font-semibold mb-6 flex items-center gap-2 text-white">
                <RefreshCw size={20} className="text-brand-500" />
                Parámetros de Entrada
              </h2>
              
              <div className="space-y-6">
                <div className="group">
                  <label className="block text-sm font-medium text-slate-400 mb-2 group-focus-within:text-brand-500 transition-colors">
                    Consumo Diario Promedio
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      name="avgDailyUsage"
                      value={params.avgDailyUsage}
                      onChange={handleInputChange}
                      className="w-full bg-dark-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                    />
                    <TrendingDown className="absolute right-4 top-3.5 text-slate-600" size={20} />
                  </div>
                  <p className="text-xs text-slate-500 mt-1">Unidades vendidas/consumidas por día.</p>
                </div>

                <div className="group">
                  <label className="block text-sm font-medium text-slate-400 mb-2 group-focus-within:text-brand-500 transition-colors">
                    Tiempo de Entrega (Días)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      name="leadTime"
                      value={params.leadTime}
                      onChange={handleInputChange}
                      className="w-full bg-dark-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                    />
                    <Clock className="absolute right-4 top-3.5 text-slate-600" size={20} />
                  </div>
                  <p className="text-xs text-slate-500 mt-1">Días desde la orden hasta la recepción.</p>
                </div>

                <div className="group">
                  <label className="block text-sm font-medium text-slate-400 mb-2 group-focus-within:text-brand-500 transition-colors">
                    Stock de Seguridad
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      name="safetyStock"
                      value={params.safetyStock}
                      onChange={handleInputChange}
                      className="w-full bg-dark-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                    />
                    <ShieldAlert className="absolute right-4 top-3.5 text-slate-600" size={20} />
                  </div>
                  <p className="text-xs text-slate-500 mt-1">Colchón para variaciones de demanda.</p>
                </div>
              </div>
            </div>

             {/* AI Call to Action */}
             <div className="bg-gradient-to-br from-indigo-900 to-purple-900 p-6 rounded-2xl border border-indigo-700 shadow-xl relative overflow-hidden">
                <div className="relative z-10">
                  <h3 className="text-lg font-semibold text-white mb-2 flex items-center gap-2">
                    <BrainCircuit size={20} />
                    Consultor AI Gemini
                  </h3>
                  <p className="text-indigo-200 text-sm mb-4">
                    Obtén un análisis estratégico personalizado basado en tu configuración actual.
                  </p>
                  <button
                    onClick={handleAnalyze}
                    disabled={analysisStatus === AnalysisStatus.LOADING}
                    className="w-full bg-white text-indigo-900 font-bold py-3 px-4 rounded-xl hover:bg-indigo-50 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {analysisStatus === AnalysisStatus.LOADING ? (
                      <>
                        <RefreshCw className="animate-spin" size={18} /> Analizando...
                      </>
                    ) : (
                      <>
                        <Sparkles size={18} /> Analizar Estrategia
                      </>
                    )}
                  </button>
                </div>
                {/* Decorative background circle */}
                <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-purple-500 rounded-full blur-3xl opacity-20"></div>
             </div>
          </div>

          {/* Right Column: Visualization & Results (8 columns) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InfoCard 
                title="Punto de Reorden (ROP)"
                value={rop.toLocaleString()}
                description="Unidades en inventario para disparar orden"
                icon={Package}
                colorClass="text-brand-500"
              />
              <InfoCard 
                title="Demanda en Espera"
                value={(params.avgDailyUsage * params.leadTime).toLocaleString()}
                description="Consumo estimado durante Lead Time"
                icon={Clock}
                colorClass="text-orange-500"
              />
            </div>

            {/* Chart Area */}
            <InventoryChart params={params} rop={rop} />

            {/* AI Results Section */}
            {(analysisStatus === AnalysisStatus.SUCCESS || analysisStatus === AnalysisStatus.ERROR) && (
              <div className={`p-6 rounded-2xl border shadow-xl transition-all duration-500 ${
                  analysisStatus === AnalysisStatus.ERROR ? 'bg-red-900/20 border-red-800' : 'bg-dark-800 border-slate-700'
                }`}>
                
                <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  {analysisStatus === AnalysisStatus.ERROR ? (
                    <ShieldAlert className="text-red-500" />
                  ) : (
                    <Sparkles className="text-purple-400" />
                  )}
                  {analysisStatus === AnalysisStatus.ERROR ? 'Error de Análisis' : 'Análisis Estratégico'}
                </h3>

                <div className="prose prose-invert prose-p:text-slate-300 prose-li:text-slate-300 prose-headings:text-slate-100 max-w-none">
                  {analysisStatus === AnalysisStatus.ERROR ? (
                    <p className="text-red-300">Hubo un problema al conectar con Gemini. Por favor verifica tu conexión o intenta más tarde.</p>
                  ) : (
                    <ReactMarkdown 
                      components={{
                        ul: ({node, ...props}) => <ul className="space-y-3 list-none pl-0" {...props} />,
                        li: ({node, ...props}) => (
                          <li className="flex items-start gap-3 bg-slate-800/50 p-3 rounded-lg border border-slate-700/50" {...props}>
                             <ChevronRight className="shrink-0 text-brand-500 mt-1" size={16} />
                             <span>{props.children}</span>
                          </li>
                        )
                      }}
                    >
                      {analysis}
                    </ReactMarkdown>
                  )}
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default App;