import { useEffect, useState } from 'react';
import {
  Box, Typography, Grid, Card, CardContent,
  FormControl, InputLabel, Select, MenuItem, ToggleButtonGroup, ToggleButton,
} from '@mui/material';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from 'recharts';
import { api } from '../api/client';

const STATES = [
  { v: '',   l: 'All Germany' },
  { v: '01', l: 'Schleswig-Holstein' }, { v: '02', l: 'Hamburg' },
  { v: '03', l: 'Niedersachsen' },      { v: '04', l: 'Bremen' },
  { v: '05', l: 'Nordrhein-Westfalen' },{ v: '06', l: 'Hessen' },
  { v: '07', l: 'Rheinland-Pfalz' },   { v: '08', l: 'Baden-Württemberg' },
  { v: '09', l: 'Bayern' },             { v: '10', l: 'Saarland' },
  { v: '11', l: 'Berlin' },             { v: '12', l: 'Brandenburg' },
  { v: '13', l: 'Mecklenburg-Vorpommern' },{ v: '14', l: 'Sachsen' },
  { v: '15', l: 'Sachsen-Anhalt' },     { v: '16', l: 'Thüringen' },
];
const YEARS = ['', 2021, 2022, 2023];

const PART_COLORS = {
  cyclists:    '#4F46E5',
  cars:        '#06B6D4',
  pedestrians: '#F59E0B',
  motorcycles: '#8B5CF6',
  trucks:      '#10B981',
  others:      '#94A3B8',
};
const PART_LABELS = {
  cyclists: 'Cyclists', cars: 'Cars', pedestrians: 'Pedestrians',
  motorcycles: 'Motorcycles', trucks: 'Trucks', others: 'Others',
};
const SEV_COLORS = ['#EF4444', '#F59E0B', '#3B82F6'];

const DarkTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <Box sx={{ bgcolor: '#0F172A', color: '#F1F5F9', px: 2, py: 1.5, borderRadius: 2, fontSize: '0.813rem', minWidth: 120 }}>
      {label && <Typography sx={{ color: '#94A3B8', fontSize: '0.7rem', mb: 0.5 }}>{label}</Typography>}
      {payload.map(p => (
        <Box key={p.dataKey} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
          <span style={{ color: p.fill || p.color }}>{p.name || p.dataKey}</span>
          <span style={{ fontWeight: 700 }}>{Number(p.value).toLocaleString('de-DE')}</span>
        </Box>
      ))}
    </Box>
  );
};

export default function AnalyticsPage() {
  const [stateF, setStateF] = useState('');
  const [yearF,  setYearF]  = useState('');

  const [byState,   setByState]   = useState([]);
  const [severity,  setSeverity]  = useState([]);
  const [parts,     setParts]     = useState([]);

  useEffect(() => {
    const params = {};
    if (stateF) params.state = stateF;
    if (yearF)  params.year  = yearF;

    Promise.all([
      api.analytics.byState(yearF ? { year: yearF } : {}),
      api.analytics.bySeverity(params),
      api.analytics.participantTotals(params),
    ]).then(([s, sv, p]) => {
      setByState(s.data || []);
      setSeverity(sv.data || []);
      setParts(p.data || []);
    });
  }, [stateF, yearF]);

  const top12 = byState.slice(0, 12).map(r => ({
    name: r.state_name?.split(' ')[0] || r.ags,
    count: r.count,
  }));

  const partsFormatted = parts.map(p => ({
    ...p,
    label: PART_LABELS[p.type] || p.type,
    fill: PART_COLORS[p.type] || '#94A3B8',
  }));

  const totalParts = parts.reduce((s, p) => s + (p.count || 0), 0);

  return (
    <Box>
      <Box mb={4} sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ color: '#0F172A', mb: 0.5 }}>Analytics</Typography>
          <Typography variant="body2">Filter by state and year to explore the data</Typography>
        </Box>
        {/* Filters */}
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          <FormControl size="small" sx={{ minWidth: 200, bgcolor: '#fff', borderRadius: 1.5 }}>
            <InputLabel>State</InputLabel>
            <Select value={stateF} label="State" onChange={e => setStateF(e.target.value)}>
              {STATES.map(s => <MenuItem key={s.v} value={s.v}>{s.l}</MenuItem>)}
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 120, bgcolor: '#fff', borderRadius: 1.5 }}>
            <InputLabel>Year</InputLabel>
            <Select value={yearF} label="Year" onChange={e => setYearF(e.target.value)}>
              {YEARS.map(y => <MenuItem key={String(y)} value={y}>{y || 'All Years'}</MenuItem>)}
            </Select>
          </FormControl>
        </Box>
      </Box>

      <Grid container spacing={2.5}>

        {/* Accidents by State — horizontal bar */}
        <Grid item xs={12} xl={8}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 0.5 }}>Accidents by State</Typography>
              <Typography variant="body2" sx={{ mb: 2.5 }}>Top 12 states by accident count</Typography>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={top12} layout="vertical" margin={{ left: 0, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false}
                         tickFormatter={v => (v / 1000).toFixed(0) + 'k'} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fill: '#475569', fontWeight: 600 }}
                         axisLine={false} tickLine={false} width={90} />
                  <Tooltip content={<DarkTooltip />} />
                  <Bar dataKey="count" fill="#4F46E5" radius={[0, 6, 6, 0]} maxBarSize={22} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Severity Pie */}
        <Grid item xs={12} xl={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 0.5 }}>Severity Split</Typography>
              <Typography variant="body2" sx={{ mb: 2 }}>1=Fatal · 2=Severe · 3=Light</Typography>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={severity} dataKey="count" nameKey="label"
                       cx="50%" cy="50%" innerRadius={50} outerRadius={80}
                       paddingAngle={3} startAngle={90} endAngle={-270}>
                    {severity.map((_, i) => <Cell key={i} fill={SEV_COLORS[i]} />)}
                  </Pie>
                  <Tooltip content={<DarkTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: 1 }}>
                {severity.map((s, i) => (
                  <Box key={s.label} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box sx={{ width: 10, height: 10, borderRadius: 1, bgcolor: SEV_COLORS[i] }} />
                      <Typography sx={{ fontSize: '0.813rem', color: '#64748B' }}>{s.label}</Typography>
                    </Box>
                    <Typography sx={{ fontSize: '0.813rem', fontWeight: 700, color: '#0F172A' }}>
                      {s.count?.toLocaleString('de-DE')}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Participant totals — unique to V3 schema */}
        <Grid item xs={12}>
          <Card sx={{ border: '2px solid #EEF2FF' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
                <Typography variant="h6">Participant Type Totals</Typography>
                <Box sx={{ bgcolor: '#EEF2FF', color: '#4F46E5', fontSize: '0.68rem', fontWeight: 800,
                           px: 1, py: 0.25, borderRadius: 1, border: '1px solid #C7D2FE' }}>
                  V3 SCHEMA UNIQUE
                </Box>
              </Box>
              <Typography variant="body2" sx={{ mb: 3 }}>
                SUM(cyclists), SUM(cars), … — direct aggregation on integer count columns
              </Typography>

              <Grid container spacing={2} mb={3}>
                {partsFormatted.map(p => (
                  <Grid item xs={6} sm={4} md={2} key={p.type}>
                    <Box sx={{ textAlign: 'center', bgcolor: '#F8FAFC', borderRadius: 2, p: 2, border: '1px solid #E2E8F0' }}>
                      <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: p.fill, mx: 'auto', mb: 0.75 }} />
                      <Typography sx={{ fontSize: '1.25rem', fontWeight: 800, color: '#0F172A', lineHeight: 1 }}>
                        {p.count.toLocaleString('de-DE')}
                      </Typography>
                      <Typography sx={{ fontSize: '0.72rem', color: '#94A3B8', mt: 0.5, fontWeight: 600 }}>
                        {p.label}
                      </Typography>
                      <Typography sx={{ fontSize: '0.65rem', color: '#CBD5E1', mt: 0.25 }}>
                        {totalParts ? ((p.count / totalParts) * 100).toFixed(1) + '%' : '—'}
                      </Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>

              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={partsFormatted} margin={{ top: 0, right: 10, bottom: 0, left: -10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false}
                         tickFormatter={v => (v / 1000).toFixed(0) + 'k'} />
                  <Tooltip content={<DarkTooltip />} />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={48}>
                    {partsFormatted.map(p => <Cell key={p.type} fill={p.fill} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

      </Grid>
    </Box>
  );
}
