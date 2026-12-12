import fs from 'fs';
import http from 'http';

const endpoints = [
  '/api/health',
  '/api/dashboard/metrics',
  '/api/clients',
  '/api/cases',
  '/api/hearings',
  '/api/tasks',
  '/api/documents',
  '/api/finance/invoices',
  '/api/team',
  '/api/roles',
  '/api/audit',
  '/api/courts',
  '/api/judges',
  '/api/communications/templates',
  '/api/ai/conversations'
];

async function testEndpoints() {
  const results = [];
  for (const endpoint of endpoints) {
    try {
      const res = await fetch(`http://localhost:3001${endpoint}`, {
         headers: {
            'Content-Type': 'application/json',
            'x-user-id': 'devadmin'
         }
      });
      const data = await res.json();
      results.push({ endpoint, status: res.status, success: data.success, type: Array.isArray(data.data) ? 'array' : typeof data.data });
    } catch (err) {
      results.push({ endpoint, error: err.message });
    }
  }
  console.table(results);
}

testEndpoints();
