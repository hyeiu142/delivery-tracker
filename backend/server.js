const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// --- Simulated Data ---
const CITY_CENTER = { lat: 10.7769, lng: 106.7009 }; // Ho Chi Minh City

function randomOffset(range = 0.05) {
  return (Math.random() - 0.5) * range * 2;
}

function generateRoute(startLat, startLng, endLat, endLng, steps = 8) {
  const route = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const jitter = (1 - t) * 0.002;
    route.push({
      lat: startLat + (endLat - startLat) * t + randomOffset(jitter),
      lng: startLng + (endLng - startLng) * t + randomOffset(jitter),
    });
  }
  return route;
}

const deliveries = [
  {
    id: 'DEL-001',
    customerName: 'Nguyen Van An',
    address: '123 Le Loi, District 1',
    status: 'In Transit',
    eta: '14:30',
    packageType: 'Electronics',
    driver: 'Tran Minh Duc',
    driverPhone: '+84 901 234 567',
    origin: { lat: 10.7900, lng: 106.6950 },
    destination: { lat: 10.7650, lng: 106.7100 },
    progress: 45,
  },
  {
    id: 'DEL-002',
    customerName: 'Le Thi Bich',
    address: '45 Nguyen Hue, District 1',
    status: 'Delivered',
    eta: '13:00',
    packageType: 'Clothing',
    driver: 'Pham Quoc Hung',
    driverPhone: '+84 902 345 678',
    origin: { lat: 10.8050, lng: 106.7150 },
    destination: { lat: 10.7720, lng: 106.7020 },
    progress: 100,
  },
  {
    id: 'DEL-003',
    customerName: 'Hoang Minh Tuan',
    address: '78 Tran Hung Dao, District 5',
    status: 'Delayed',
    eta: '16:00',
    packageType: 'Documents',
    driver: 'Nguyen Thanh Long',
    driverPhone: '+84 903 456 789',
    origin: { lat: 10.7850, lng: 106.6800 },
    destination: { lat: 10.7550, lng: 106.6950 },
    progress: 20,
  },
  {
    id: 'DEL-004',
    customerName: 'Phan Thi Lan',
    address: '22 Hai Ba Trung, Binh Thanh',
    status: 'In Transit',
    eta: '15:15',
    packageType: 'Food & Beverages',
    driver: 'Le Van Hoa',
    driverPhone: '+84 904 567 890',
    origin: { lat: 10.8100, lng: 106.7200 },
    destination: { lat: 10.8000, lng: 106.7080 },
    progress: 70,
  },
  {
    id: 'DEL-005',
    customerName: 'Vo Duc Thanh',
    address: '99 Dien Bien Phu, District 3',
    status: 'In Transit',
    eta: '14:45',
    packageType: 'Medical Supplies',
    driver: 'Bui Thi Mai',
    driverPhone: '+84 905 678 901',
    origin: { lat: 10.7750, lng: 106.6900 },
    destination: { lat: 10.7820, lng: 106.6970 },
    progress: 60,
  },
  {
    id: 'DEL-006',
    customerName: 'Dinh Ngoc Ha',
    address: '55 Cach Mang Thang 8, District 10',
    status: 'Delivered',
    eta: '11:30',
    packageType: 'Home Appliances',
    driver: 'Tran Van Khanh',
    driverPhone: '+84 906 789 012',
    origin: { lat: 10.7680, lng: 106.6820 },
    destination: { lat: 10.7700, lng: 106.6900 },
    progress: 100,
  },
];

// Generate vehicle positions (simulated real-time)
let vehiclePositions = {};
deliveries.forEach((d) => {
  const t = d.progress / 100;
  vehiclePositions[d.id] = {
    lat: d.origin.lat + (d.destination.lat - d.origin.lat) * t + randomOffset(0.001),
    lng: d.origin.lng + (d.destination.lng - d.origin.lng) * t + randomOffset(0.001),
  };
});

// Simulate vehicle movement every 5 seconds
setInterval(() => {
  deliveries.forEach((d) => {
    if (d.status === 'In Transit') {
      const t = d.progress / 100;
      vehiclePositions[d.id] = {
        lat: d.origin.lat + (d.destination.lat - d.origin.lat) * t + randomOffset(0.001),
        lng: d.origin.lng + (d.destination.lng - d.origin.lng) * t + randomOffset(0.001),
      };
      d.progress = Math.min(100, d.progress + Math.random() * 0.5);
    }
  });
}, 5000);

// --- Routes ---

// GET all deliveries with vehicle positions
app.get('/api/deliveries', (req, res) => {
  try {
    const data = deliveries.map((d) => ({
      ...d,
      vehiclePosition: vehiclePositions[d.id] || null,
    }));
    res.json({ success: true, data, timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to fetch deliveries' });
  }
});

// GET single delivery
app.get('/api/deliveries/:id', (req, res) => {
  try {
    const delivery = deliveries.find((d) => d.id === req.params.id);
    if (!delivery) {
      return res.status(404).json({ success: false, error: 'Delivery not found' });
    }
    res.json({
      success: true,
      data: { ...delivery, vehiclePosition: vehiclePositions[delivery.id] },
    });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to fetch delivery' });
  }
});

// GET route for a specific delivery
app.get('/api/deliveries/:id/route', (req, res) => {
  try {
    const delivery = deliveries.find((d) => d.id === req.params.id);
    if (!delivery) {
      return res.status(404).json({ success: false, error: 'Delivery not found' });
    }
    const route = generateRoute(
      delivery.origin.lat,
      delivery.origin.lng,
      delivery.destination.lat,
      delivery.destination.lng,
      10
    );
    res.json({ success: true, data: { deliveryId: delivery.id, route } });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to fetch route' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Delivery Tracker API is running', timestamp: new Date().toISOString() });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`🚚 Delivery Tracker API running on http://localhost:${PORT}`);
});
