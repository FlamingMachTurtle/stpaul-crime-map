# St. Paul Crime Map - Feature Documentation

## Core Features

### Interactive Map (Leaflet.js)
- Full-screen interactive map of St. Paul, Minnesota
- OpenStreetMap tile layer with attribution
- Bounded to St. Paul city limits (prevents panning outside area)
- Zoom levels 11-18 for detailed street-level viewing
- Neighborhood district boundaries with color-coded overlays

### Crime Data Visualization
- Up to 1000 most recent crime incidents displayed
- Incidents loaded dynamically from REST API
- Real-time filtering updates the displayed data
- Neighborhood selection highlights district boundaries

### Filtering System
- **Date Filter** - All dates, Today, Last 7 days, Last 30 days, Custom range
- **Time Filter** - All times, Morning, Afternoon, Evening, Night
- **Crime Type Filter** - Multi-select panel with all 194 crime codes
- **Neighborhood Filter** - Dropdown with all 17 St. Paul neighborhoods
- **Incident Limit** - Configurable maximum incidents (default 1000)

### Analytics Dashboard
- **Incident Count** - Total visible incidents
- **Time of Day Chart** - Bar chart showing incidents by 3-hour buckets
- **Day of Week Chart** - Bar chart showing distribution across weekdays
- **Top Areas** - Ranked list of neighborhoods by incident count
- Collapsible panel to save screen space

### Address Search
- Search box with autocomplete suggestions
- Reverse geocoding updates search bar when map moves
- Manual latitude/longitude input fields
- "Go" button to navigate to searched location

### Report New Incident
- Form to submit new crime incidents to the database
- Required fields: Date, Time, Crime Type, Neighborhood, Block Address
- Optional fields: Case Number, Police Grid, Description
- Validation before submission
- Success/error feedback

## REST API Features

### GET /codes
- Returns all 194 crime type codes
- Optional `?code=` filter for specific codes
- Ordered by code number

### GET /neighborhoods  
- Returns all 17 St. Paul neighborhoods
- Optional `?id=` filter for specific neighborhoods
- Ordered by neighborhood number

### GET /incidents
- Returns crime incidents with configurable filters:
  - `start_date` / `end_date` - Date range
  - `code` - Crime type filter
  - `grid` - Police grid filter
  - `neighborhood` - Neighborhood filter
  - `limit` - Maximum results (default 1000)
- Ordered by date/time (newest first)

### PUT /new-incident
- Add new incident to database
- Validates case number uniqueness
- Returns error if duplicate case number

### DELETE /remove-incident
- Remove incident by case number
- Returns error if case number not found

## Technical Features

### Monorepo Architecture
- Single `npm run dev` starts both servers
- Vite proxy for seamless frontend-to-backend communication
- Shared package.json at root level

### Auto-Connect
- Frontend automatically connects to backend via proxy
- Falls back to manual URL entry if proxy unavailable
- Quick Connect button for localhost:8000

### Responsive Design
- Foundation CSS framework
- Mobile-friendly layout
- Collapsible panels for small screens

## Database

- SQLite3 database (51 MB)
- Three tables: Codes, Neighborhoods, Incidents
- Contains historical crime data from St. Paul Open Data

