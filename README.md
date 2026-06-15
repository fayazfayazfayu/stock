# Stock Broker Client Web Dashboard

A real-time stock broker dashboard that lets users log in with their email, subscribe to supported stocks, and watch live price updates — no page refresh required.

## Features

- **Email login** — Sign in with any valid email address (no password required for this demo)
- **Stock subscriptions** — Subscribe/unsubscribe to supported tickers: `GOOG`, `TSLA`, `AMZN`, `META`, `NVDA`
- **Live price updates** — Prices refresh every second via WebSocket (simulated with random price changes)
- **Multi-user support** — Two or more users can be logged in simultaneously with different subscriptions; each dashboard updates independently

## Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | React 19 + Vite                     |
| Backend  | Node.js + Express                   |
| Realtime | Socket.io                           |
| Storage  | In-memory                           |

## Project Structure

```
Stock/
├── client/          # React frontend (port 5173)
│   └── src/
│       ├── components/
│       │   ├── Login.jsx
│       │   ├── Dashboard.jsx
│       │   └── StockCard.jsx
│       └── App.jsx
├── server/          # Express + Socket.io backend (port 3001)
│   └── index.js
├── package.json     # Root scripts to run both
└── README.md
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- npm (comes with Node.js)

### Installation

```bash
# Clone the repo (or navigate to the project folder)
cd Stock

# Install all dependencies (root + server + client)
npm run install:all
```

### Running the App

```bash
# Start both server and client concurrently
npm run dev
```

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:3001

### Testing Multi-User

1. Open http://localhost:5173 in your browser and log in as `alice@example.com`
2. Subscribe to `GOOG` and `TSLA`
3. Open a second browser window (or incognito) and log in as `bob@example.com`
4. Subscribe to `AMZN` and `NVDA`
5. Watch both dashboards update independently every second

## API Endpoints

| Method | Endpoint        | Description                    |
|--------|-----------------|--------------------------------|
| GET    | `/api/stocks`   | List supported stock tickers   |
| POST   | `/api/login`    | Login with `{ "email": "..." }`|
| GET    | `/api/me`       | Get current user (Bearer token)|

## WebSocket Events

| Event          | Direction       | Description                        |
|----------------|-----------------|------------------------------------|
| `subscribe`    | Client → Server | Subscribe to a stock ticker        |
| `unsubscribe`  | Client → Server | Unsubscribe from a stock ticker    |
| `subscriptions`| Server → Client | Current subscription list          |
| `prices`       | Server → Client | Full price snapshot for user       |
| `priceUpdate`  | Server → Client | Incremental price update (1/sec)   |

## Scripts

| Command              | Description                          |
|----------------------|--------------------------------------|
| `npm run dev`        | Run server + client in development   |
| `npm run dev:server` | Run backend only                     |
| `npm run dev:client` | Run frontend only                    |
| `npm run build`      | Build frontend for production        |

## License

MIT
