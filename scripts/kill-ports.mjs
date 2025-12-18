#!/usr/bin/env node
/**
 * Kill processes running on specified ports
 * Cross-platform solution for clearing ports before starting servers
 */

import { execSync } from 'node:child_process';
import { platform } from 'node:os';

const ports = process.argv.slice(2).map(p => parseInt(p)).filter(p => !isNaN(p));

if (ports.length === 0) {
  console.log('Usage: node kill-ports.mjs <port1> [port2] ...');
  process.exit(0);
}

const isWindows = platform() === 'win32';

for (const port of ports) {
  try {
    if (isWindows) {
      // Windows: Find process using port and kill it
      const result = execSync(`netstat -ano | findstr :${port}`, { encoding: 'utf8', stdio: 'pipe' });
      const lines = result.trim().split('\n');
      const pids = new Set();
      
      for (const line of lines) {
        const match = line.match(/\s+(\d+)\s*$/);
        if (match) {
          pids.add(match[1]);
        }
      }
      
      for (const pid of pids) {
        try {
          execSync(`taskkill /PID ${pid} /F`, { stdio: 'ignore' });
          console.log(`✓ Killed process ${pid} on port ${port}`);
        } catch (e) {
          // Process might already be gone
        }
      }
    } else {
      // macOS/Linux: Use lsof to find and kill process
      try {
        const pid = execSync(`lsof -ti:${port}`, { encoding: 'utf8', stdio: 'pipe' }).trim();
        if (pid) {
          const pids = pid.split('\n').filter(p => p);
          for (const p of pids) {
            try {
              execSync(`kill -9 ${p}`, { stdio: 'ignore' });
              console.log(`✓ Killed process ${p} on port ${port}`);
            } catch (e) {
              // Process might already be gone
            }
          }
        }
      } catch (e) {
        // No process found on this port - that's fine
        console.log(`  Port ${port} is free`);
      }
    }
  } catch (error) {
    // Port is already free or error finding process
    console.log(`  Port ${port} is free`);
  }
}

