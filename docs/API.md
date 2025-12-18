# St. Paul Crime API Documentation

RESTful API for accessing St. Paul, Minnesota crime incident data.

**Base URL:** `http://localhost:8000`

---

## Endpoints

### GET /codes

Returns a list of crime type codes and their descriptions.

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `code` | string | Comma-separated list of codes to filter (e.g., `?code=110,700`) |

**Response:**

```json
[
  {"code": 100, "type": "MURDER"},
  {"code": 110, "type": "Murder, Non Negligent Manslaughter"},
  {"code": 120, "type": "Murder, Manslaughter By Negligence"},
  {"code": 210, "type": "Rape, By Force"},
  {"code": 220, "type": "Rape, Attempt"},
  {"code": 300, "type": "Robbery"}
]
```

**Example:**

```bash
# Get all codes
curl http://localhost:8000/codes

# Get specific codes
curl "http://localhost:8000/codes?code=110,700,900"
```

---

### GET /neighborhoods

Returns a list of St. Paul neighborhoods.

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | string | Comma-separated list of neighborhood IDs to filter (e.g., `?id=1,5,10`) |

**Response:**

```json
[
  {"id": 1, "name": "Conway/Battlecreek/Highwood"},
  {"id": 2, "name": "Greater East Side"},
  {"id": 3, "name": "West Side"},
  {"id": 4, "name": "Dayton's Bluff"},
  {"id": 5, "name": "Payne/Phalen"},
  {"id": 6, "name": "North End"},
  {"id": 7, "name": "Thomas/Dale(Frogtown)"},
  {"id": 8, "name": "Summit/University"},
  {"id": 9, "name": "West Seventh"},
  {"id": 10, "name": "Como"},
  {"id": 11, "name": "Hamline/Midway"},
  {"id": 12, "name": "St. Anthony"},
  {"id": 13, "name": "Union Park"},
  {"id": 14, "name": "Macalester-Groveland"},
  {"id": 15, "name": "Highland"},
  {"id": 16, "name": "Summit Hill"},
  {"id": 17, "name": "Capitol River"}
]
```

**Example:**

```bash
# Get all neighborhoods
curl http://localhost:8000/neighborhoods

# Get specific neighborhoods
curl "http://localhost:8000/neighborhoods?id=1,7,14"
```

---

### GET /incidents

Returns a list of crime incidents, ordered by date/time (newest first).

**Query Parameters:**

| Parameter | Type | Description | Default |
|-----------|------|-------------|---------|
| `start_date` | string | First date to include (YYYY-MM-DD) | None |
| `end_date` | string | Last date to include (YYYY-MM-DD) | None |
| `code` | string | Comma-separated crime codes | All |
| `grid` | string | Comma-separated police grid numbers | All |
| `neighborhood` | string | Comma-separated neighborhood IDs | All |
| `limit` | number | Maximum incidents to return | 1000 |

**Response:**

```json
[
  {
    "case_number": "19245020",
    "date": "2019-10-30",
    "time": "23:57:08",
    "code": 9954,
    "incident": "Proactive Police Visit",
    "police_grid": 87,
    "neighborhood_number": 7,
    "block": "THOMAS AV  & VICTORIA"
  },
  {
    "case_number": "19245016",
    "date": "2019-10-30",
    "time": "23:53:04",
    "code": 9954,
    "incident": "Proactive Police Visit",
    "police_grid": 87,
    "neighborhood_number": 7,
    "block": "98X UNIVERSITY AV W"
  }
]
```

**Examples:**

```bash
# Get last 10 incidents
curl "http://localhost:8000/incidents?limit=10"

# Filter by date range
curl "http://localhost:8000/incidents?start_date=2019-01-01&end_date=2019-12-31"

# Filter by crime type (robbery = 300, theft = 600)
curl "http://localhost:8000/incidents?code=300,600&limit=50"

# Filter by neighborhood
curl "http://localhost:8000/incidents?neighborhood=7,8,9&limit=100"

# Combined filters
curl "http://localhost:8000/incidents?start_date=2019-06-01&end_date=2019-08-31&code=700&neighborhood=1,2,3&limit=200"
```

---

### PUT /new-incident

Add a new crime incident to the database.

**Request Body:**

```json
{
  "case_number": "TEST001",
  "date": "2024-01-15",
  "time": "14:30:00",
  "code": 700,
  "incident": "Auto Theft",
  "police_grid": 87,
  "neighborhood_number": 7,
  "block": "100 MAIN ST"
}
```

**Response:**

- **200 OK** - `"OK"` - Incident added successfully
- **500 Error** - `"Case number already exists"` - Duplicate case number

**Example:**

```bash
curl -X PUT http://localhost:8000/new-incident \
  -H "Content-Type: application/json" \
  -d '{
    "case_number": "TEST001",
    "date": "2024-01-15",
    "time": "14:30:00",
    "code": 700,
    "incident": "Auto Theft",
    "police_grid": 87,
    "neighborhood_number": 7,
    "block": "100 MAIN ST"
  }'
```

---

### DELETE /remove-incident

Remove a crime incident from the database.

**Request Body:**

```json
{
  "case_number": "TEST001"
}
```

**Response:**

- **200 OK** - `"OK"` - Incident removed successfully
- **500 Error** - `"Case number does not exist"` - Case not found

**Example:**

```bash
curl -X DELETE http://localhost:8000/remove-incident \
  -H "Content-Type: application/json" \
  -d '{"case_number": "TEST001"}'
```

---

## Database Schema

### Codes Table

| Column | Type | Description |
|--------|------|-------------|
| code | INTEGER | Crime type numeric code (primary key) |
| incident_type | TEXT | Crime type description |

### Neighborhoods Table

| Column | Type | Description |
|--------|------|-------------|
| neighborhood_number | INTEGER | Neighborhood ID (primary key) |
| neighborhood_name | TEXT | Neighborhood name |

### Incidents Table

| Column | Type | Description |
|--------|------|-------------|
| case_number | TEXT | Unique case identifier (primary key) |
| date_time | DATETIME | When incident occurred |
| code | INTEGER | Crime type code (foreign key to Codes) |
| incident | TEXT | Specific incident description |
| police_grid | INTEGER | Police grid number |
| neighborhood_number | INTEGER | Neighborhood ID (foreign key) |
| block | TEXT | Approximate address |

---

## Error Handling

All endpoints return appropriate HTTP status codes:

| Status | Meaning |
|--------|---------|
| 200 | Success |
| 500 | Server error (database error or validation failure) |

Error responses include a text description of the problem.

