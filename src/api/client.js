import axios from 'axios';

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  timeout: 20000,
});

export const api = {
  dashboard: {
    summary: () => http.get('/api/dashboard/summary').then(r => r.data),
  },
  mandatory: {
    earliestYear:        ()  => http.get('/api/mandatory/earliest-year').then(r => r.data),
    accidentsByState:    (p) => http.get('/api/mandatory/accidents-by-state-year', { params: p }).then(r => r.data),
    earliestByState:     (p) => http.get('/api/mandatory/earliest-year-by-state',  { params: p }).then(r => r.data),
    pedestrianAccidents: (p) => http.get('/api/mandatory/pedestrian-accidents',     { params: p }).then(r => r.data),
    ratePer100k:         (p) => http.get('/api/mandatory/rate-per-100k',            { params: p }).then(r => r.data),
    fatalByState:        (p) => http.get('/api/mandatory/fatal-by-state',           { params: p }).then(r => r.data),
  },
  analytics: {
    byState:           (p) => http.get('/api/analytics/by-state',           { params: p }).then(r => r.data),
    bySeverity:        (p) => http.get('/api/analytics/by-severity',        { params: p }).then(r => r.data),
    trend:             (p) => http.get('/api/analytics/trend',              { params: p }).then(r => r.data),
    participantTotals: (p) => http.get('/api/analytics/participant-totals', { params: p }).then(r => r.data),
    heatmap:           (p) => http.get('/api/analytics/heatmap',            { params: p }).then(r => r.data),
  },
  sources: {
    list:   () => http.get('/api/sources/').then(r => r.data),
    health: () => http.get('/api/sources/health').then(r => r.data),
  },
};
