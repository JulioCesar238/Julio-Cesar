import React from 'react';
import { LucideIcon } from 'lucide-react';

interface InfoCardProps {
  title: string;
  value: string | number;
  description: string;
  icon: LucideIcon;
  colorClass: string;
}

export const InfoCard: React.FC<InfoCardProps> = ({ title, value, description, icon: Icon, colorClass }) => {
  return (
    <div className={`p-6 rounded-2xl bg-dark-800 border border-slate-700 shadow-lg relative overflow-hidden group hover:border-${colorClass} transition-colors duration-300`}>
      <div className={`absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity ${colorClass}`}>
        <Icon size={64} />
      </div>
      <div className="relative z-10">
        <h3 className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-2">{title}</h3>
        <div className="text-4xl font-bold text-white mb-2">{value}</div>
        <p className="text-slate-500 text-sm">{description}</p>
      </div>
    </div>
  );
};