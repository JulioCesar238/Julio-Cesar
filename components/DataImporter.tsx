import React, { useState, useRef } from 'react';
import { Upload, FileSpreadsheet, AlertCircle, CheckCircle2, X } from 'lucide-react';
import { parseInventoryExcel, ExtractedData } from '../utils/excel';

interface DataImporterProps {
  onDataLoaded: (data: ExtractedData) => void;
}

export const DataImporter: React.FC<DataImporterProps> = ({ onDataLoaded }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const processFile = async (file: File) => {
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
        throw new Error("Por favor carga un archivo Excel válido (.xlsx)");
      }

      const data = await parseInventoryExcel(file);
      onDataLoaded(data);
      setSuccess(`Se analizaron ${data.recordCount} movimientos exitosamente.`);
    } catch (err: any) {
      setError(err.message || "Error al procesar el archivo");
    } finally {
      setIsLoading(false);
      setIsDragging(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      processFile(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  return (
    <div className="bg-dark-800 p-6 rounded-2xl border border-slate-700 shadow-xl mb-6">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <FileSpreadsheet className="text-brand-500" />
        Importar Movimientos de Inventario
      </h3>

      <div 
        className={`relative border-2 border-dashed rounded-xl p-8 transition-all duration-300 flex flex-col items-center justify-center text-center cursor-pointer
          ${isDragging ? 'border-brand-500 bg-brand-900/20' : 'border-slate-600 hover:border-slate-500 hover:bg-slate-800/50'}
        `}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept=".xlsx, .xls"
          onChange={handleFileSelect}
        />
        
        {isLoading ? (
            <div className="animate-pulse flex flex-col items-center">
                <Upload className="text-brand-500 mb-3 animate-bounce" size={40} />
                <span className="text-slate-300">Procesando transacciones...</span>
            </div>
        ) : (
            <>
                <Upload className={`mb-3 transition-colors ${isDragging ? 'text-brand-400' : 'text-slate-500'}`} size={40} />
                <p className="text-slate-300 font-medium mb-1">Arrastra tu Excel aquí o haz clic</p>
                <p className="text-slate-500 text-xs">Soporta .xlsx</p>
            </>
        )}
      </div>

      {/* Instructions */}
      <div className="mt-4 p-4 bg-slate-900/50 rounded-xl border border-slate-800 text-sm">
        <h4 className="text-slate-400 font-semibold mb-3 flex items-center gap-2">
          <AlertCircle size={14} /> Orden de Columnas Requerido:
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs text-slate-500 font-mono">
            <div className="bg-dark-900 p-2 rounded border border-slate-700 flex flex-col">
              <span className="text-slate-300 font-bold mb-1">A: Fecha Mov.</span>
              <span>Cuándo ocurrió</span>
            </div>
            <div className="bg-dark-900 p-2 rounded border border-slate-700 flex flex-col">
              <span className="text-slate-300 font-bold mb-1">B: Tipo</span>
              <span>'Entrada' o 'Salida'</span>
            </div>
            <div className="bg-dark-900 p-2 rounded border border-slate-700 flex flex-col">
              <span className="text-slate-300 font-bold mb-1">C: Cantidad</span>
              <span>Numérico</span>
            </div>
            <div className="bg-dark-900 p-2 rounded border border-slate-700 flex flex-col">
              <span className="text-slate-300 font-bold mb-1">D: Fecha Pedido</span>
              <span>Requerido en Entradas</span>
            </div>
            <div className="bg-dark-900 p-2 rounded border border-slate-700 flex flex-col">
              <span className="text-slate-300 font-bold mb-1">E: Fecha Ingreso</span>
              <span>Almacén (Entradas)</span>
            </div>
            <div className="bg-dark-900 p-2 rounded border border-slate-700 flex flex-col opacity-50">
              <span className="text-slate-300 font-bold mb-1">F: Stock Final</span>
              <span>Opcional</span>
            </div>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="mt-4 p-3 bg-red-900/20 border border-red-800 text-red-200 rounded-lg flex items-center gap-2 text-sm animate-in slide-in-from-top-2">
            <X size={16} /> {error}
        </div>
      )}
      
      {success && (
        <div className="mt-4 p-3 bg-green-900/20 border border-green-800 text-green-200 rounded-lg flex items-center gap-2 text-sm animate-in slide-in-from-top-2">
            <CheckCircle2 size={16} /> {success}
        </div>
      )}

    </div>
  );
};