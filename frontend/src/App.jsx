import React, { useState, useEffect, useCallback } from 'react';
import { Truck, AlertCircle, RefreshCw } from 'lucide-react';
import DeliveryList from './components/DeliveryList';
import DeliveryMap from './components/DeliveryMap';
import StatsBar from './components/StatsBar';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const POLL_INTERVAL = 5000;

export default function App() {
  const [deliveries, setDeliveries] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [route, setRoute] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchDeliveries = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/deliveries`);
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const json = await res.json();
      if (!json.success) throw new Error(json.error || 'Failed to fetch deliveries');
      setDeliveries(json.data);
      setLastUpdated(new Date());
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchRoute = useCallback(async (id) => {
    if (!id) { setRoute(null); return; }
    setRouteLoading(true);
    setRouteError(null);
    try {
      const res = await fetch(`${API_BASE}/api/deliveries/${id}/route`);
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const json = await res.json();
      if (!json.success) throw new Error(json.error || 'Failed to fetch route');
      setRoute(json.data.route);
    } catch (err) {
      setRouteError(err.message);
      setRoute(null);
    } finally {
      setRouteLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDeliveries();
    const interval = setInterval(fetchDeliveries, POLL_INTERVAL);
    return () => clearInterval(interval);
  }, [fetchDeliveries]);

  useEffect(() => {
    fetchRoute(selectedId);
  }, [selectedId, fetchRoute]);

  const handleSelect = (id) => {
    setSelectedId(prev => prev === id ? null : id);
  };

  const selectedDelivery = deliveries.find(d => d.id === selectedId) || null;

  return (
    <div className="flex flex-col h-screen bg-slate-950 overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-5 py-3 bg-slate-900 border-b border-slate-800 flex-shrink-0 z-10">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-blue-600 shadow-lg">
            <Truck size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold text-white leading-none">Delivery Tracker</h1>
            <p className="text-xs text-slate-400 leading-none mt-0.5">Real-time Fleet Dashboard</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {lastUpdated && (
            <span className="text-xs text-slate-500 hidden sm:block">
              Updated {lastUpdated.toLocaleTimeString()}
            </span>
          )}
          <button
            onClick={fetchDeliveries}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors border border-slate-700"
          >
            <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
            <span className="text-xs text-emerald-400 font-medium">Live</span>
          </div>
        </div>
      </header>

      {/* Stats Bar */}
      <StatsBar deliveries={deliveries} />

      {/* Error Banner */}
      {error && (
        <div className="flex items-center gap-2 px-5 py-2 bg-red-950 border-b border-red-800 text-red-300 text-sm flex-shrink-0">
          <AlertCircle size={14} />
          <span>{error}</span>
          <button onClick={fetchDeliveries} className="ml-auto text-red-400 hover:text-red-200 underline text-xs">
            Retry
          </button>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className="w-80 flex-shrink-0 border-r border-slate-800 flex flex-col overflow-hidden bg-slate-900">
          <DeliveryList
            deliveries={deliveries}
            selectedId={selectedId}
            onSelect={handleSelect}
            loading={loading}
          />
        </div>

        {/* Map Area */}
        <div className="flex-1 relative">
          {routeError && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 z-[500] flex items-center gap-2 px-4 py-2 bg-red-950 border border-red-800 text-red-300 text-xs rounded-lg shadow-lg">
              <AlertCircle size={13} />
              {routeError}
            </div>
          )}
          {routeLoading && (
            <div className="absolute top-3 right-3 z-[500] flex items-center gap-2 px-3 py-2 bg-slate-800 border border-slate-700 text-slate-300 text-xs rounded-lg shadow-lg">
              <div className="spinner w-4 h-4 border-2"></div>
              Loading route...
            </div>
          )}
          <DeliveryMap
            deliveries={deliveries}
            selectedDelivery={selectedDelivery}
            route={route}
            onMarkerClick={handleSelect}
          />
        </div>
      </div>
    </div>
  );
}
