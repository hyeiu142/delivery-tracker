import React from 'react';
import { Package, Truck, CheckCircle, Clock } from 'lucide-react';

export default function StatsBar({ deliveries }) {
    const stats = {
        total: deliveries.length,
        inTransit: deliveries.filter(d => d.status === 'In Transit').length,
        delivered: deliveries.filter(d => d.status === 'Delivered').length,
        delayed: deliveries.filter(d => d.status === 'Delayed').length,
    };

    const items = [
        { label: 'Total', value: stats.total, icon: Package, color: 'text-slate-300', bg: 'bg-slate-700' },
        { label: 'In Transit', value: stats.inTransit, icon: Truck, color: 'text-blue-400', bg: 'bg-blue-900/40' },
        { label: 'Delivered', value: stats.delivered, icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-900/40' },
        { label: 'Delayed', value: stats.delayed, icon: Clock, color: 'text-amber-400', bg: 'bg-amber-900/40' },
    ];

    return (
        <div className="flex items-center gap-0.5 px-5 py-2 bg-slate-900 border-b border-slate-800 flex-shrink-0">
            {items.map((item, i) => {
                const Icon = item.icon;
                return (
                    <div key={i} className={`flex items-center gap-2 px-4 py-1.5 rounded-lg ${item.bg} mr-2`}>
                        <Icon size={14} className={item.color} />
                        <div>
                            <div className={`text-lg font-bold leading-none ${item.color}`}>{item.value}</div>
                            <div className="text-xs text-slate-500 leading-none mt-0.5">{item.label}</div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
