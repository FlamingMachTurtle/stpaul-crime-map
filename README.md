# St. Paul Crime Map

> Interactive crime data visualization and analysis tool for St. Paul, Minnesota

![Vue](https://img.shields.io/badge/Vue.js-3.x-4FC08D?logo=vue.js)
![Express](https://img.shields.io/badge/Express-4.x-000000?logo=express)
![SQLite](https://img.shields.io/badge/SQLite-3-003B57?logo=sqlite)
![Leaflet](https://img.shields.io/badge/Leaflet-1.9-199900?logo=leaflet)

---

## Overview

St. Paul Crime Map is a full-stack web application that provides interactive visualization and analysis of crime incident data for St. Paul, Minnesota. The application combines a RESTful API backend with a modern Vue.js frontend to deliver real-time crime data exploration.

### Key Features

- **Interactive Map** - Explore crime incidents on a Leaflet.js map with neighborhood boundaries and district overlays
- **Advanced Filtering** - Filter incidents by date range, crime type, neighborhood, and time of day
- **RESTful API** - Complete CRUD operations for crime incident data with query parameters for flexible data retrieval
- **Analytics Dashboard** - Visual statistics showing crime distribution by hour, day, and type
- **Geocoding** - Address search with reverse geocoding to locate specific areas
- **Responsive Design** - Built with Foundation CSS for a mobile-friendly experience

### Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Vue 3, Vite, Leaflet.js, Foundation CSS |
| Backend | Node.js, Express.js |
| Database | SQLite3 |
| Build | Vite, npm workspaces |

---

## Installation Instructions

### Prerequisites

- **Node.js** 20.x or higher
- **npm** 10.x or higher
- **Git**

### Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/stpaul-crime-map.git
   cd stpaul-crime-map
   ```

2. **Download the database**
   
   The SQLite database is not included in the repository due to size.
   - Download `stpaul_crime.sqlite3` (51 MB)
   - Place it in the `server/db/` directory

3. **Install all dependencies**
   ```bash
   npm run install:all
   ```
   This installs dependencies for the root, server, and client packages.

---

## Usage Instructions

### Development Mode (Recommended)

Start both the API server and Vue development server with a single command:

```bash
npm run dev
```

This automatically:
- Kills any existing processes on ports 8000 and 5173
- Launches **Backend API** at `http://localhost:8000`
- Launches **Frontend** at `http://localhost:5173` (with API proxy)

Open your browser to `http://localhost:5173` to use the application.

**Note:** The `dev` script automatically clears ports 8000 and 5173 before starting, so you won't encounter "port already in use" errors.

### Individual Services

Run the backend and frontend separately:

```bash
# Backend only
npm run dev:server

# Frontend only (requires backend running)
npm run dev:client
```

### API Testing with curl

Test the REST API directly:

```bash
# Get all crime codes
curl http://localhost:8000/codes

# Get neighborhoods
curl http://localhost:8000/neighborhoods

# Get recent incidents (limited to 10)
curl "http://localhost:8000/incidents?limit=10"

# Filter by date range
curl "http://localhost:8000/incidents?start_date=2019-01-01&end_date=2019-12-31"

# Add a new incident
curl -X PUT http://localhost:8000/new-incident \
  -H "Content-Type: application/json" \
  -d '{"case_number":"TEST001","date":"2024-01-01","time":"12:00:00","code":100,"incident":"Test","police_grid":1,"neighborhood_number":1,"block":"100 MAIN ST"}'

# Delete an incident
curl -X DELETE http://localhost:8000/remove-incident \
  -H "Content-Type: application/json" \
  -d '{"case_number":"TEST001"}'
```

### Production Build

Build the frontend for production:

```bash
npm run build
```

Output will be in `client/dist/`.

---

## API Documentation

See [docs/API.md](docs/API.md) for complete API endpoint documentation.

### Quick Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/codes` | List all crime type codes |
| GET | `/neighborhoods` | List all neighborhoods |
| GET | `/incidents` | List crime incidents (with filtering) |
| PUT | `/new-incident` | Add a new crime incident |
| DELETE | `/remove-incident` | Remove a crime incident |

---

## Project Structure

```
stpaul-crime-map/
├── client/                 # Vue.js frontend
│   ├── src/
│   │   ├── App.vue        # Main application component
│   │   └── main.js        # Vue entry point
│   ├── public/            # Static assets
│   └── vite.config.js     # Vite configuration with API proxy
├── server/                 # Express.js backend
│   ├── server.mjs         # REST API server
│   └── db/                # SQLite database location
├── docs/                   # Documentation
│   ├── API.md             # API reference
│   └── screenshots/       # Application screenshots
└── package.json           # Monorepo configuration
```

---

## Contributors

- **Eli** - Author
- **Caiden** - Contributor
- **Charlotte** - Contributor

---

## License

MIT License - See [LICENSE](LICENSE) for details.

---

## Acknowledgments

- Crime data sourced from [St. Paul Open Data](https://information.stpaul.gov/datasets/stpaul::crime-incident-report/about)
- Map tiles by [OpenStreetMap](https://www.openstreetmap.org/)
- District boundaries from St. Paul District Council GeoJSON

