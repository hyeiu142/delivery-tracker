import React, { useEffect, useRef, useCallback } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Truck } from 'lucide-react';

const DEFAULT_CENTER = [10.7769, 106.7009];
const DEFAULT_ZOOM = 13;

const STATUS_COLORS = {
    'In Transit': { bg: '#3b82f6', glow: '#60a5fa', ring: 'rgba(29,78,216,0.4)' },
    'Delivered': { bg: '#10b981', glow: '#34d399', ring: 'rgba(6,95,70,0.4)' },
    'Delayed': { bg: '#f59e0b', glow: '#fbbf24', ring: 'rgba(146,64,14,0.4)' },
};

function vehicleIconHtml(status) {
    const c = STATUS_COLORS[status] || STATUS_COLORS['In Transit'];
    return `<div style="width:32px;height:32px;background:${c.bg};border:2.5px solid ${c.glow};
    border-radius:50%;display:flex;align-items:center;justify-content:center;
    box-shadow:0 0 0 5px ${c.ring},0 4px 12px rgba(0,0,0,0.5);">
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5"
      stroke-linecap="round" stroke-linejoin="round">
      <rect x="1" y="3" width="15" height="13"/>
      <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/>
      <circle cx="5.5" cy="18.5" r="2.5"/>
      <circle cx="18.5" cy="18.5" r="2.5"/>
    </svg>
  </div>`;
}

function popupHtml(d) {
    const c = STATUS_COLORS[d.status] || STATUS_COLORS['In Transit'];
    return `<div style="font-family:Inter,sans-serif;min-width:175px;color:#cbd5e1">
    <div style="display:flex;align-items:center;gap:7px;margin-bottom:8px">
      <span style="width:8px;height:8px;border-radius:50%;background:${c.bg};display:inline-block"></span>
      <b style="color:#f1f5f9;font-size:13px">${d.id}</b>
      <span style="font-size:10px;padding:1px 6px;border-radius:4px;background:#1e293b;color:${c.glow}">${d.status}</span>
    </div>
    <p style="margin:2px 0;font-size:11px"><span style="color:#94a3b8">Customer:</span> ${d.customerName}</p>
    <p style="margin:2px 0;font-size:11px"><span style="color:#94a3b8">Driver:</span> ${d.driver}</p>
    <p style="margin:2px 0;font-size:11px"><span style="color:#94a3b8">ETA:</span> ${d.eta}</p>
    <p style="margin:2px 0;font-size:11px"><span style="color:#94a3b8">Package:</span> ${d.packageType}</p>
  </div>`;
}

export default function DeliveryMap({ deliveries, selectedDelivery, route, onMarkerClick }) {
    const mapRef = useRef(null);
    const mapInstanceRef = useRef(null);
    const markersRef = useRef({});
    const routeLayerRef = useRef(null);
    const destMarkerRef = useRef(null);
    const originMarkerRef = useRef(null);

    // Initialize map once
    useEffect(() => {
        if (mapInstanceRef.current) return;

        const map = L.map(mapRef.current, {
            center: DEFAULT_CENTER,
            zoom: DEFAULT_ZOOM,
            zoomControl: true,
        });

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        }).addTo(map);

        mapInstanceRef.current = map;

        return () => {
            map.remove();
            mapInstanceRef.current = null;
        };
    }, []);

    // Update vehicle markers
    useEffect(() => {
        const map = mapInstanceRef.current;
        if (!map) return;

        // Remove stale markers
        const currentIds = new Set(deliveries.map(d => d.id));
        Object.keys(markersRef.current).forEach(id => {
            if (!currentIds.has(id)) {
                markersRef.current[id].remove();
                delete markersRef.current[id];
            }
        });

        // Add/update markers
        deliveries.forEach(d => {
            const pos = d.vehiclePosition;
            if (!pos) return;

            const icon = L.divIcon({
                html: vehicleIconHtml(d.status),
                className: '',
                iconSize: [32, 32],
                iconAnchor: [16, 16],
                popupAnchor: [0, -22],
            });

            if (markersRef.current[d.id]) {
                markersRef.current[d.id].setLatLng([pos.lat, pos.lng]).setIcon(icon);
                markersRef.current[d.id].getPopup()?.setContent(popupHtml(d));
            } else {
                const marker = L.marker([pos.lat, pos.lng], { icon })
                    .addTo(map)
                    .bindPopup(popupHtml(d), { maxWidth: 220 })
                    .on('click', () => onMarkerClick(d.id));
                markersRef.current[d.id] = marker;
            }
        });
    }, [deliveries, onMarkerClick]);

    // Update route & fly to selected
    useEffect(() => {
        const map = mapInstanceRef.current;
        if (!map) return;

        // Clear previous route
        if (routeLayerRef.current) { routeLayerRef.current.remove(); routeLayerRef.current = null; }
        if (destMarkerRef.current) { destMarkerRef.current.remove(); destMarkerRef.current = null; }
        if (originMarkerRef.current) { originMarkerRef.current.remove(); originMarkerRef.current = null; }

        if (!selectedDelivery) return;

        // Fly to vehicle position
        const pos = selectedDelivery.vehiclePosition || selectedDelivery.destination;
        if (pos) map.flyTo([pos.lat, pos.lng], 14, { duration: 1.2 });

        // Draw route
        if (route && route.length > 1) {
            const latlngs = route.map(p => [p.lat, p.lng]);
            const glowLine = L.polyline(latlngs, { color: '#60a5fa', weight: 8, opacity: 0.2 });
            const mainLine = L.polyline(latlngs, { color: '#3b82f6', weight: 3, opacity: 0.9, dashArray: '8 4' });
            routeLayerRef.current = L.layerGroup([glowLine, mainLine]).addTo(map);
        }

        // Destination marker (red teardrop)
        if (selectedDelivery.destination) {
            const destIcon = L.divIcon({
                html: `<div style="width:22px;height:22px;background:#ef4444;border:2px solid #fca5a5;
          border-radius:50% 50% 50% 0;transform:rotate(-45deg);
          box-shadow:0 4px 8px rgba(0,0,0,0.4)"></div>`,
                className: '',
                iconSize: [22, 22],
                iconAnchor: [11, 22],
                popupAnchor: [0, -26],
            });
            destMarkerRef.current = L.marker(
                [selectedDelivery.destination.lat, selectedDelivery.destination.lng],
                { icon: destIcon }
            ).addTo(map)
                .bindPopup(`<div style="font-family:Inter,sans-serif;color:#cbd5e1;font-size:11px">
          <b style="color:#f87171">Destination</b><br>
          ${selectedDelivery.customerName}<br>${selectedDelivery.address}
        </div>`);
        }

        // Origin circle
        if (selectedDelivery.origin) {
            originMarkerRef.current = L.circleMarker(
                [selectedDelivery.origin.lat, selectedDelivery.origin.lng],
                { radius: 7, color: '#6366f1', fillColor: '#818cf8', fillOpacity: 1, weight: 2 }
            ).addTo(map)
                .bindPopup(`<div style="font-family:Inter,sans-serif;color:#cbd5e1;font-size:11px">
          <b style="color:#818cf8">Origin / Warehouse</b>
        </div>`);
        }
    }, [selectedDelivery, route]);

    return (
        <div className="relative w-full h-full">
            <div ref={mapRef} style={{ width: '100%', height: '100%' }} />

            {/* Legend */}
            <div style={{
                position: 'absolute', bottom: 28, right: 12, zIndex: 500,
                background: 'rgba(15,23,42,0.92)', border: '1px solid #334155',
                borderRadius: 12, padding: '10px 14px', backdropFilter: 'blur(8px)',
                pointerEvents: 'none',
            }}>
                <div style={{ fontSize: 10, color: '#64748b', fontWeight: 600, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>Legend</div>
                {Object.entries(STATUS_COLORS).map(([status, c]) => (
                    <div key={status} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <div style={{ width: 10, height: 10, borderRadius: '50%', background: c.bg, boxShadow: `0 0 6px ${c.glow}` }} />
                        <span style={{ fontSize: 11, color: '#94a3b8' }}>{status}</span>
                    </div>
                ))}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4, paddingTop: 4, borderTop: '1px solid #1e293b' }}>
                    <div style={{ width: 10, height: 10, borderRadius: '50% 50% 50% 0', background: '#ef4444', transform: 'rotate(-45deg)' }} />
                    <span style={{ fontSize: 11, color: '#94a3b8' }}>Destination</span>
                </div>
            </div>

            {/* Empty state */}
            {deliveries.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center bg-slate-900/60" style={{ zIndex: 400 }}>
                    <div className="text-center p-6 bg-slate-800 border border-slate-700 rounded-2xl shadow-xl">
                        <Truck size={36} className="text-blue-400 mx-auto mb-3" />
                        <p className="text-slate-300 font-semibold">No deliveries to display</p>
                        <p className="text-slate-500 text-sm mt-1">Waiting for delivery data...</p>
                    </div>
                </div>
            )}
        </div>
    );
}
