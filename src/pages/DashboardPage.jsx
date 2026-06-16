import { useEffect, useState } from 'react';
import { Grid, Card, CardContent, Typography, Box, Skeleton } from '@mui/material';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend,
} from 'recharts';
import StatCard from '../components/StatCard';
import { api } from '../api/client';

import WarningRoundedIcon       from '@mui/icons-material/WarningRounded';
import DangerousRoundedIcon     from '@mui/icons-material/DangerousRounded';
import DirectionsWalkRoundedIcon from '@mui/icons-material/DirectionsWalkRounded';
import PedalBikeRoundedIcon     from '@mui/icons-material/PedalBikeRounded';

const SEV_COLORS  = ['#EF4444', '#F59E0B', '#3B82F6'];
const AREA_GRAD   = '#4F46E5';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <Box sx={{ bgcolor: '#0F172A', color: '#F1F5F9', px: 2, py: 1.5, borderRadius: 2, fontSize: '0.813rem' }}>
      <Typography sx={{ color: '#94A3B8', fontSize: '0.7rem', mb: 0.5 }}>{label}</Typography>
      <Typography sx={{ fontWeight: 700, fontSize: '1rem' }}>
        {payload[0].value?.toLocaleString('de-DE')}
      </Typography>
    </Box>
  );
};

export default function DashboardPage() {
  const [data,    setData]    = useState(null);
  const [trend,   setTrend]   = useState([]);
  const [sevData, setSevData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.dashboard.summary(),
      api.analytics.trend({}),
      api.analytics.bySeverity({}),
    ])
      .then(([s, t, sv]) => {
        setData(s);
        setTrend(t.data || []);
        setSevData(sv.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    {
      label: 'Total Accidents',
      value: data?.total_accidents,
      icon: <WarningRoundedIcon fontSize="inherit" />,
      color: '#4F46E5', bg: '#EEF2FF',
      sub: `${data?.earliest_year}–${data?.latest_year}`,
    },
    {
      label: 'Fatal Accidents',
      value: data?.fatal_accidents,
      icon: <DangerousRoundedIcon fontSize="inherit" />,
      color: '#EF4444', bg: '#FEF2F2',
      sub: data?.total_accidents
        ? `${((data.fatal_accidents / data.total_accidents) * 100).toFixed(1)}% of total`
        : null,
    },
    {
      label: 'Pedestrian Involvements',
      value: data?.total_pedestrian_involvements,
      icon: <DirectionsWalkRoundedIcon fontSize="inherit" />,
      color: '#F59E0B', bg: '#FFFBEB',
    },
    {
      label: 'Cyclist Involvements',
      value: data?.total_cyclist_involvements,
      icon: <PedalBikeRoundedIcon fontSize="inherit" />,
      color: '#10B981', bg: '#ECFDF5',
    },
  ];

  return (
    <Box>
      {/* Page header */}
      <Box mb={4}>
        <Typography variant="h4" sx={{ color: '#0F172A', mb: 0.5 }}>Overview</Typography>
        <Typography variant="body2" sx={{ color: '#64748B' }}>
          German road accident statistics · Unfallatlas open data
        </Typography>
      </Box>

      {/* KPI row */}
      <Grid container spacing={2.5} mb={3}>
        {cards.map(c => (
          <Grid item xs={12} sm={6} lg={3} key={c.label}>
            <StatCard {...c} loading={loading} />
          </Grid>
        ))}
      </Grid>

      {/* Charts row */}
      <Grid container spacing={2.5}>

        {/* Trend area chart */}
        <Grid item xs={12} lg={7}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Box mb={2.5}>
                <Typography variant="h6" sx={{ color: '#0F172A' }}>Accident Trend</Typography>
                <Typography variant="body2">Year-over-year accident count</Typography>
              </Box>
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={trend} margin={{ top: 5, right: 5, bottom: 0, left: -10 }}>
                  <defs>
                    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor={AREA_GRAD} stopOpacity={0.15} />
                      <stop offset="95%" stopColor={AREA_GRAD} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                  <XAxis dataKey="year" tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} tickFormatter={v => (v / 1000).toFixed(0) + 'k'} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="count" stroke={AREA_GRAD} strokeWidth={2.5}
                        fill="url(#areaGrad)" dot={{ fill: AREA_GRAD, strokeWidth: 0, r: 4 }}
                        activeDot={{ r: 6, fill: AREA_GRAD }} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Severity donut */}
        <Grid item xs={12} lg={5}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Box mb={2.5}>
                <Typography variant="h6" sx={{ color: '#0F172A' }}>Severity Breakdown</Typography>
                <Typography variant="body2">All years combined</Typography>
              </Box>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={sevData} dataKey="count" nameKey="label"
                       cx="45%" cy="50%" innerRadius={55} outerRadius={88}
                       paddingAngle={3} startAngle={90} endAngle={-270}>
                    {sevData.map((_, i) => (
                      <Cell key={i} fill={SEV_COLORS[i % SEV_COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend formatter={(val) => <span style={{ fontSize: 12, color: '#64748B', fontWeight: 500 }}>{val}</span>} />
                  <Tooltip formatter={v => v.toLocaleString('de-DE')} />
                </PieChart>
              </ResponsiveContainer>
              {/* Legend breakdown */}
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: 1 }}>
                {sevData.map((s, i) => (
                  <Box key={s.label} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: SEV_COLORS[i] }} />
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

        {/* Info cards */}
        {data && (
          <Grid item xs={12}>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              {[
                { label: 'States with data', value: data.states_with_data },
                { label: 'Earliest year',    value: data.earliest_year },
                { label: 'Latest year',      value: data.latest_year },
                { label: 'Years available',  value: data.years_available?.join(', ') },
                { label: 'Schema version',   value: 'Participant Count (V3)' },
                { label: 'License',          value: 'dl-de/by-2-0' },
              ].map(({ label, value }) => (
                <Box key={label} sx={{
                  bgcolor: '#fff', border: '1px solid #E2E8F0', borderRadius: 2,
                  px: 2.5, py: 1.5, flexGrow: 1, minWidth: 140,
                }}>
                  <Typography sx={{ fontSize: '0.7rem', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    {label}
                  </Typography>
                  <Typography sx={{ fontSize: '0.875rem', fontWeight: 700, color: '#0F172A', mt: 0.25 }}>
                    {value ?? '—'}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Grid>
        )}

      </Grid>
    </Box>
  );
}
