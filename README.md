# 🚚 Real-time Delivery Tracking Dashboard

A full-stack web application that provides real-time monitoring of delivery vehicles on an interactive map. Built with a Node.js/Express backend and a React/Vite frontend using Leaflet.js for geospatial visualization.

## Features

- **Live Map** — Interactive Leaflet.js map displaying simulated vehicle positions updated every 5 seconds
- **Delivery Sidebar** — High-density list of active deliveries with status, progress bars, and driver details
- **Route Visualization** — Click any delivery to see its planned route overlaid on the map with a fly-to animation
- **Status Filtering** — Filter deliveries by In Transit, Delivered, or Delayed status
- **Stats Bar** — At-a-glance counts of total, in-transit, delivered, and delayed shipments
- **Error Handling** — API errors surface inline with retry options; no silent failures
- **Auto-polling** — Delivery data refreshes automatically every 5 seconds

## Tech Stack

| Layer | Technology |
|---|---|
| Backend Runtime | Node.js |
| Backend Framework | Express |
| Frontend Framework | React (via Vite) |
| Styling | Tailwind CSS |
| Maps | Leaflet + React-Leaflet |
| Icons | Lucide-React |

## Getting Started

### Prerequisites

- Node.js ≥ 18
- npm ≥ 9

### 1. Backend

```bash
cd backend
npm install
npm run dev       # starts on http://localhost:3001
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev       # starts on http://localhost:5173
```

Open **http://localhost:5173** in your browser.

### API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/deliveries` | All deliveries with vehicle positions |
| GET | `/api/deliveries/:id` | Single delivery detail |
| GET | `/api/deliveries/:id/route` | Simulated route coordinates |

## Project Structure

```
delivery-tracker/
├── LICENSE
├── README.md
├── backend/
│   ├── package.json
│   └── server.js
└── frontend/
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        └── components/
            ├── DeliveryList.jsx
            ├── DeliveryMap.jsx
            └── StatsBar.jsx
```

---

## Open Source Libraries

### Backend

| Library | Version | License |
|---|---|---|
| [Express](https://expressjs.com/) | ^4.18.2 | MIT |
| [cors](https://github.com/expressjs/cors) | ^2.8.5 | MIT |
| [nodemon](https://nodemon.io/) (dev) | ^3.0.2 | MIT |

### Frontend

| Library | Version | License |
|---|---|---|
| [React](https://react.dev/) | ^18.x | MIT |
| [Vite](https://vitejs.dev/) | ^5.x | MIT |
| [Leaflet](https://leafletjs.com/) | ^1.9.x | BSD-2-Clause |
| [React-Leaflet](https://react-leaflet.js.org/) | ^4.x | MIT |
| [Tailwind CSS](https://tailwindcss.com/) | ^3.x | MIT |
| [Lucide-React](https://lucide.dev/) | ^0.x | ISC |
| [PostCSS](https://postcss.org/) | ^8.x | MIT |
| [Autoprefixer](https://github.com/postcss/autoprefixer) | ^10.x | MIT |

---

## License

This project is licensed under the **MIT License** — see the [LICENSE](./LICENSE) file for details.

```
MIT License © 2026 Real-time Delivery Tracking Dashboard
```
