import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { InventoryParams } from '../types';

interface InventoryChartProps {
  params: InventoryParams;
  rop: number;
}

export const InventoryChart: React.FC<InventoryChartProps> = ({ params, rop }) => {
  const data = useMemo(() => {
    const { avgDailyUsage, leadTime } = params;
    // Simulate a cycle starting from max stock (ROP + Economic Order Quantity approximation, just for visual)
    // Assume Order Quantity is roughly enough for 2x Lead Time for this simulation
    const orderQuantity = avgDailyUsage * leadTime * 2; 
    const maxStock = rop + orderQuantity;
    
    const points = [];
    let currentStock = maxStock;
    // Simulate enough days to show depletion, reorder trigger, and arrival
    const totalDays = Math.ceil(maxStock / avgDailyUsage) + 5; 

    for (let day = 0; day <= totalDays; day++) {
        // If we go below zero, clamp to zero (stockout)
        let stock = Math.max(0, maxStock - (day * avgDailyUsage));
        
        // Simple sawtooth visualization: When we hit day X, stock arrives? 
        // For ROP viz, we just want to show the decline intersecting the ROP line.
        
        points.push({
            day: `Día ${day}`,
            stock: Number(stock.toFixed(0)),
            rop: rop,
            safety: params.safetyStock
        });
    }
    return points;
  }, [params, rop]);

  return (
    <div className="w-full h-[300px] bg-dark-800 rounded-2xl border border-slate-700 p-4 shadow-xl">
      <h3 className="text-slate-300 text-sm font-semibold mb-4 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-brand-500"></span>
        Simulación de Agotamiento de Stock
      </h3>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorStock" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
          <XAxis dataKey="day" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
          <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f8fafc' }}
            itemStyle={{ color: '#e2e8f0' }}
          />
          <Area 
            type="monotone" 
            dataKey="stock" 
            stroke="#0ea5e9" 
            strokeWidth={3}
            fillOpacity={1} 
            fill="url(#colorStock)" 
            name="Nivel de Stock"
          />
          <ReferenceLine y={rop} stroke="#f59e0b" strokeDasharray="5 5" label={{ value: 'Punto de Reorden (ROP)', position: 'insideTopRight', fill: '#f59e0b', fontSize: 12 }} />
          <ReferenceLine y={params.safetyStock} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'Stock de Seguridad', position: 'insideBottomRight', fill: '#ef4444', fontSize: 12 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};