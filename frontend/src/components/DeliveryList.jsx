import React from 'react';
import {
    Package, Truck, CheckCircle, Clock, ChevronRight,
    MapPin, User, Phone, Box
} from 'lucide-react';

const STATUS_CONFIG = {
    'In Transit': {
        color: 'text-blue-400',
        bg: 'bg-blue-900/30 border-blue-800/50',
        dot: 'bg-blue-400',
        icon: Truck,
        badge: 'text-blue-300 bg-blue-900/60 border border-blue-700/50',
    },
    'Delivered': {
        color: 'text-emerald-400',
        bg: 'bg-emerald-900/30 border-emerald-800/50',
        dot: 'bg-emerald-400',
        icon: CheckCircle,
        badge: 'text-emerald-300 bg-emerald-900/60 border border-emerald-700/50',
    },
    'Delayed': {
        color: 'text-amber-400',
        bg: 'bg-amber-900/30 border-amber-800/50',
        dot: 'bg-amber-400',
        icon: Clock,
        badge: 'text-amber-300 bg-amber-900/60 border border-amber-700/50',
    },
};

function DeliveryCard({ delivery, isSelected, onSelect }) {
    const cfg = STATUS_CONFIG[delivery.status] || STATUS_CONFIG['In Transit'];
    const Icon = cfg.icon;

    return (
        <button
            onClick={() => onSelect(delivery.id)}
            className={`
        w-full text-left p-3 rounded-xl border transition-all duration-200 mb-2 group
        ${isSelected
                    ? 'bg-blue-900/30 border-blue-600/60 shadow-lg shadow-blue-900/20'
                    : 'bg-slate-800/50 border-slate-700/50 hover:bg-slate-800 hover:border-slate-600'
                }
      `}
        >
            <div className="flex items-start justify-between gap-2">
                {/* Left: status icon + info */}
                <div className="flex items-start gap-2.5 flex-1 min-w-0">
                    <div className={`
            flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center mt-0.5
            ${isSelected ? 'bg-blue-600' : 'bg-slate-700'}
          `}>
                        <Icon size={14} className={isSelected ? 'text-white' : cfg.color} />
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-mono text-slate-400">{delivery.id}</span>
                            <span className={`text-xs px-1.5 py-0.5 rounded-md font-medium ${cfg.badge}`}>
                                {delivery.status}
                            </span>
                        </div>
                        <p className="text-sm font-semibold text-white truncate">{delivery.customerName}</p>
                        <div className="flex items-center gap-1 mt-0.5">
                            <MapPin size={10} className="text-slate-500 flex-shrink-0" />
                            <p className="text-xs text-slate-400 truncate">{delivery.address}</p>
                        </div>
                    </div>
                </div>
                <ChevronRight
                    size={14}
                    className={`flex-shrink-0 mt-1 transition-transform ${isSelected ? 'text-blue-400 rotate-90' : 'text-slate-600 group-hover:text-slate-400'}`}
                />
            </div>

            {/* Progress bar */}
            {delivery.status !== 'Delivered' && (
                <div className="mt-2.5">
                    <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-slate-500">Progress</span>
                        <span className="text-xs font-medium text-slate-300">{Math.round(delivery.progress)}%</span>
                    </div>
                    <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                        <div
                            className={`h-full rounded-full transition-all duration-700 ${delivery.status === 'Delayed' ? 'bg-amber-500' : 'bg-blue-500'
                                }`}
                            style={{ width: `${delivery.progress}%` }}
                        />
                    </div>
                </div>
            )}
            {delivery.status === 'Delivered' && (
                <div className="mt-2 h-1.5 bg-emerald-900/40 rounded-full overflow-hidden">
                    <div className="h-full w-full bg-emerald-500 rounded-full" />
                </div>
            )}

            {/* Expanded Details */}
            {isSelected && (
                <div className="mt-3 pt-3 border-t border-slate-700/50 grid grid-cols-2 gap-2">
                    <div className="flex items-center gap-1.5">
                        <Clock size={11} className="text-slate-500" />
                        <div>
                            <div className="text-xs text-slate-500">ETA</div>
                            <div className="text-xs font-semibold text-white">{delivery.eta}</div>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <Box size={11} className="text-slate-500" />
                        <div>
                            <div className="text-xs text-slate-500">Package</div>
                            <div className="text-xs font-semibold text-white truncate">{delivery.packageType}</div>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <User size={11} className="text-slate-500" />
                        <div>
                            <div className="text-xs text-slate-500">Driver</div>
                            <div className="text-xs font-semibold text-white truncate">{delivery.driver}</div>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <Phone size={11} className="text-slate-500" />
                        <div>
                            <div className="text-xs text-slate-500">Contact</div>
                            <div className="text-xs font-semibold text-white">{delivery.driverPhone.split(' ').slice(0, 3).join(' ')}</div>
                        </div>
                    </div>
                </div>
            )}
        </button>
    );
}

export default function DeliveryList({ deliveries, selectedId, onSelect, loading }) {
    const [filter, setFilter] = React.useState('All');
    const filters = ['All', 'In Transit', 'Delivered', 'Delayed'];

    const filtered = filter === 'All' ? deliveries : deliveries.filter(d => d.status === filter);

    return (
        <>
            {/* Filter tabs */}
            <div className="px-3 pt-3 pb-2 flex-shrink-0">
                <div className="flex gap-1 bg-slate-800 p-1 rounded-lg">
                    {filters.map(f => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`
                flex-1 text-xs py-1 px-1 rounded-md font-medium transition-all
                ${filter === f
                                    ? 'bg-blue-600 text-white shadow'
                                    : 'text-slate-400 hover:text-slate-200'
                                }
              `}
                        >
                            {f === 'All' ? f : f.split(' ')[0]}
                        </button>
                    ))}
                </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto px-3 pb-3">
                {loading ? (
                    <div className="flex flex-col items-center justify-center h-32 gap-3">
                        <div className="spinner"></div>
                        <p className="text-xs text-slate-500">Loading deliveries...</p>
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-32 gap-2">
                        <Package size={28} className="text-slate-600" />
                        <p className="text-sm text-slate-500">No deliveries found</p>
                    </div>
                ) : (
                    filtered.map(d => (
                        <DeliveryCard
                            key={d.id}
                            delivery={d}
                            isSelected={selectedId === d.id}
                            onSelect={onSelect}
                        />
                    ))
                )}
            </div>
        </>
    );
}
