/**
 * St. Paul Crime Data REST API Server
 * 
 * RESTful web server providing access to St. Paul, MN crime incident data.
 * Implements full CRUD operations on a SQLite database.
 * 
 * Endpoints:
 *   GET  /codes         - List crime codes
 *   GET  /neighborhoods - List neighborhoods
 *   GET  /incidents     - List crime incidents (with filtering)
 *   PUT  /new-incident  - Add a new incident
 *   DELETE /remove-incident - Remove an incident
 */

import * as path from 'node:path';
import * as url from 'node:url';

import { default as express } from 'express';
import { default as sqlite3 } from 'sqlite3';
import { default as cors } from 'cors';

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
const db_filename = path.join(__dirname, 'db', 'stpaul_crime.sqlite3');

const port = process.env.PORT || 8000;

let app = express();
app.use(cors()); // Enable cross-origin requests
app.use(express.json());

/********************************************************************
 ***   DATABASE FUNCTIONS                                         *** 
 ********************************************************************/
// Open SQLite3 database (in read-write mode)
let db = new sqlite3.Database(db_filename, sqlite3.OPEN_READWRITE, (err) => {
    if (err) {
        console.log('Error opening ' + path.basename(db_filename));
        console.log('Make sure stpaul_crime.sqlite3 is in the server/db/ folder');
    }
    else {
        console.log('Connected to ' + path.basename(db_filename));
    }
});

// Create Promise for SQLite3 database SELECT query 
function dbSelect(query, params) {
    return new Promise((resolve, reject) => {
        db.all(query, params, (err, rows) => {
            if (err) {
                reject(err);
            }
            else {
                resolve(rows);
            }
        });
    });
}

// Create Promise for SQLite3 database INSERT or DELETE query
function dbRun(query, params) {
    return new Promise((resolve, reject) => {
        db.run(query, params, (err) => {
            if (err) {
                reject(err);
            }
            else {
                resolve();
            }
        });
    });
}

/********************************************************************
 ***   REST REQUEST HANDLERS                                      *** 
 ********************************************************************/
// GET request handler for crime codes
app.get('/codes', (req, res) => {
    console.log('GET /codes', req.query);
    
    // get all codes from db
    let query = 'SELECT code, incident_type as type FROM Codes';
    let params = [];
    if (req.query.code) {
        let codes = req.query.code.split(',').map(code => code.trim());
        let placeholders = codes.map(() => '?').join(',');
        query += ` WHERE code IN (${placeholders})`;
        params = codes;
    }
    query += ' ORDER BY code';
    db.all(query, params, (err, rows) => {
        if (err) {
            res.status(500).send(err);
        } else {
            res.status(200).type('json').send(rows);
        }
    });
});

// GET request handler for neighborhoods
app.get('/neighborhoods', (req, res) => {
    console.log('GET /neighborhoods', req.query);
    
    // get all neighborhoods from db
    let query = 'SELECT neighborhood_number as id, neighborhood_name as name FROM Neighborhoods';
    let params = [];
    if (req.query.id) {
        let ids = req.query.id.split(',').map(id => id.trim());
        let placeholders = ids.map(() => '?').join(',');
        query += ` WHERE neighborhood_number IN (${placeholders})`;
        params = ids;
    }
    query += ' ORDER BY neighborhood_number';
    db.all(query, params, (err, rows) => {
        if (err) {
            res.status(500).send(err);
        } else {
            res.status(200).type('json').send(rows);
        }
    });
});

// GET request handler for crime incidents
app.get('/incidents', (req, res) => {
    console.log('GET /incidents', req.query);
    
    // build query based on params
    let query = `SELECT case_number, DATE(date_time) as date, TIME(date_time) as time, 
                 code, incident, police_grid, neighborhood_number, block 
                 FROM Incidents`;
    let conditions = [];
    let params = [];
    
    // start date filter
    if (req.query.start_date) {
        conditions.push('date_time >= ?');
        params.push(req.query.start_date + 'T00:00:00');
    }
    
    // end date filter
    if (req.query.end_date) {
        conditions.push('date_time <= ?');
        params.push(req.query.end_date + 'T23:59:59');
    }
    
    // code filter
    if (req.query.code) {
        let codes = req.query.code.split(',');
        conditions.push(`code IN (${codes.map(() => '?').join(',')})`);
        params.push(...codes);
    }
    
    // grid filter
    if (req.query.grid) {
        let grids = req.query.grid.split(',');
        conditions.push(`police_grid IN (${grids.map(() => '?').join(',')})`);
        params.push(...grids);
    }
    
    // neighborhood filter
    if (req.query.neighborhood) {
        let neighborhoods = req.query.neighborhood.split(',');
        conditions.push(`neighborhood_number IN (${neighborhoods.map(() => '?').join(',')})`);
        params.push(...neighborhoods);
    }
    
    // add WHERE if needed
    if (conditions.length > 0) {
        query += ' WHERE ' + conditions.join(' AND ');
    }
    
    query += ' ORDER BY date_time DESC';
    
    // limit
    let limit = parseInt(req.query.limit) || 1000;
    query += ' LIMIT ?';
    params.push(limit);
    
    db.all(query, params, (err, rows) => {
        if (err) {
            res.status(500).send(err);
        } else {
            res.status(200).type('json').send(rows);
        }
    });
});

// PUT request handler for new crime incident
app.put('/new-incident', (req, res) => {
    console.log('PUT /new-incident', req.body);
    
    // check if case_number already exists
    let checkQuery = 'SELECT case_number FROM Incidents WHERE case_number = ?';
    db.get(checkQuery, [req.body.case_number], (err, row) => {
        if (err) {
            res.status(500).send(err);
        } else if (row) {
            // case already exists
            res.status(500).type('txt').send('Case number already exists');
        } else {
            // insert new incident
            let insertQuery = `INSERT INTO Incidents (case_number, date_time, code, incident, police_grid, neighborhood_number, block) 
                              VALUES (?, ?, ?, ?, ?, ?, ?)`;
            let datetime = req.body.date + 'T' + req.body.time;
            db.run(insertQuery, [req.body.case_number, datetime, req.body.code, req.body.incident, 
                                req.body.police_grid, req.body.neighborhood_number, req.body.block], (err) => {
                if (err) {
                    res.status(500).send(err);
                } else {
                    res.status(200).type('txt').send('OK');
                }
            });
        }
    });
});

// DELETE request handler for crime incident
app.delete('/remove-incident', (req, res) => {
    console.log('DELETE /remove-incident', req.body);
    
    // check if case_number exists before deleting
    let checkQuery = 'SELECT case_number FROM Incidents WHERE case_number = ?';
    db.get(checkQuery, [req.body.case_number], (err, row) => {
        if (err) {
            res.status(500).send(err);
        } else if (!row) {
            // case doesn't exist
            res.status(500).type('txt').send('Case number does not exist');
        } else {
            // delete the incident
            let deleteQuery = 'DELETE FROM Incidents WHERE case_number = ?';
            db.run(deleteQuery, [req.body.case_number], (err) => {
                if (err) {
                    res.status(500).send(err);
                } else {
                    res.status(200).type('txt').send('OK');
                }
            });
        }
    });
});

/********************************************************************
 ***   START SERVER                                               *** 
 ********************************************************************/
// Start server - listen for client connections
app.listen(port, () => {
    console.log(`St. Paul Crime API running on http://localhost:${port}`);
    console.log('Available endpoints:');
    console.log('  GET  /codes');
    console.log('  GET  /neighborhoods');
    console.log('  GET  /incidents');
    console.log('  PUT  /new-incident');
    console.log('  DELETE /remove-incident');
});

