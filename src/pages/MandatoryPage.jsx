import { useState } from 'react';
import {
  Box, Typography, Grid, Card, CardContent, Button,
  CircularProgress, Alert, TextField, MenuItem,
  Chip, Divider, Collapse,
} from '@mui/material';
import PlayArrowRoundedIcon  from '@mui/icons-material/PlayArrowRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import CodeRoundedIcon        from '@mui/icons-material/CodeRounded';
import { api } from '../api/client';

const STATES = [
  'Sachsen', 'Nordrhein-Westfalen', 'Mecklenburg-Vorpommern',
  'Bayern', 'Berlin', 'Hamburg', 'Thüringen', 'Sachsen-Anhalt',
  'Schleswig-Holstein', 'Niedersachsen', 'Brandenburg', 'Hessen',
  'Rheinland-Pfalz', 'Baden-Württemberg', 'Saarland', 'Bremen',
];

function ResultBlock({ result }) {
  if (!result) return null;

  const flat = {};
  const collectFlat = (obj, prefix = '') => {
    for (const [k, v] of Object.entries(obj)) {
      if (k === 'license') continue;
      if (Array.isArray(v)) {
        flat[prefix + k] = `${v.length} rows`;
      } else if (typeof v === 'object' && v !== null) {
        collectFlat(v, prefix + k + '.');
      } else {
        flat[prefix + k] = v;
      }
    }
  };
  collectFlat(result);

  const hasData = result.data && Array.isArray(result.data);

  return (
    <Box mt={2} sx={{ bgcolor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 2, overflow: 'hidden' }}>
      <Box sx={{ bgcolor: '#F1F5F9', px: 2, py: 1, borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: 1 }}>
        <CheckCircleRoundedIcon sx={{ fontSize: 14, color: '#10B981' }} />
        <Typography sx={{ fontSize: '0.7rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          Result
        </Typography>
      </Box>
      <Box sx={{ px: 2, py: 1.5 }}>
        {hasData ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            {result.data.slice(0, 5).map((row, i) => (
              <Box key={i} sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                {Object.entries(row).filter(([k]) => k !== 'ags').map(([k, v]) => (
                  <Box key={k}>
                    <Typography sx={{ fontSize: '0.65rem', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>{k}</Typography>
                    <Typography sx={{ fontSize: '0.813rem', fontWeight: 600, color: '#0F172A' }}>
                      {typeof v === 'number' ? v.toLocaleString('de-DE') : String(v ?? '—')}
                    </Typography>
                  </Box>
                ))}
              </Box>
            ))}
            {result.data.length > 5 && (
              <Typography sx={{ fontSize: '0.75rem', color: '#94A3B8', mt: 0.5 }}>
                +{result.data.length - 5} more rows…
              </Typography>
            )}
          </Box>
        ) : (
          <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
            {Object.entries(flat).map(([k, v]) => (
              <Box key={k}>
                <Typography sx={{ fontSize: '0.65rem', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  {k.replace(/_/g, ' ')}
                </Typography>
                <Typography sx={{ fontSize: '1rem', fontWeight: 800, color: '#0F172A', mt: 0.25 }}>
                  {typeof v === 'number' ? v.toLocaleString('de-DE') : String(v ?? '—')}
                </Typography>
              </Box>
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
}

function QuestionCard({ tag, title, sql, children, onRun, loading, result, error }) {
  return (
    <Card>
      <CardContent sx={{ p: 3 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, mb: 2 }}>
          <Box sx={{
            bgcolor: result ? '#ECFDF5' : '#EEF2FF',
            color: result ? '#059669' : '#4F46E5',
            fontWeight: 800, fontSize: '0.75rem',
            px: 1.25, py: 0.5, borderRadius: 1.5, flexShrink: 0,
            border: `1px solid ${result ? '#A7F3D0' : '#C7D2FE'}`,
          }}>
            {tag}
          </Box>
          <Typography variant="subtitle1" sx={{ color: '#0F172A', lineHeight: 1.3 }}>
            {title}
          </Typography>
        </Box>

        {/* SQL hint */}
        <Box sx={{ bgcolor: '#0F172A', borderRadius: 1.5, px: 2, py: 1.25, mb: 2, fontFamily: 'monospace', fontSize: '0.72rem', color: '#94A3B8', lineHeight: 1.7 }}>
          <Box component="span" sx={{ color: '#818CF8' }}>SELECT </Box>
          <Box component="span" sx={{ color: '#34D399' }}>{sql}</Box>
        </Box>

        {/* Optional controls */}
        {children && <Box mb={2}>{children}</Box>}

        {/* Run button */}
        <Button
          variant="contained"
          size="small"
          onClick={onRun}
          disabled={loading}
          startIcon={loading ? <CircularProgress size={13} sx={{ color: '#fff' }} /> : <PlayArrowRoundedIcon />}
          sx={{ bgcolor: '#4F46E5', '&:hover': { bgcolor: '#4338CA' } }}
        >
          {loading ? 'Running…' : 'Run Query'}
        </Button>

        {error && (
          <Alert severity="error" sx={{ mt: 2, fontSize: '0.813rem' }}>{error}</Alert>
        )}

        <ResultBlock result={result} />
      </CardContent>
    </Card>
  );
}

export default function MandatoryPage() {
  const [s2, setS2] = useState('Sachsen');         const [y2, setY2] = useState(2023);
  const [s3, setS3] = useState('Nordrhein-Westfalen');
  const [s4, setS4] = useState('Mecklenburg-Vorpommern');
  const [s5, setS5] = useState('Berlin');           const [y5, setY5] = useState(2023);

  const [results, setResults] = useState({});
  const [loading, setLoading] = useState({});
  const [errors,  setErrors]  = useState({});

  const run = (key, fn) => async () => {
    setLoading(l => ({ ...l, [key]: true }));
    setErrors(e => ({ ...e, [key]: null }));
    try {
      const result = await fn();
      setResults(r => ({ ...r, [key]: result }));
    } catch (e) {
      setErrors(err => ({ ...err, [key]: e.response?.data?.detail || e.message }));
    } finally {
      setLoading(l => ({ ...l, [key]: false }));
    }
  };

  const sel = (label, val, setter) => (
    <TextField select size="small" label={label} value={val}
               onChange={e => setter(e.target.value)} sx={{ minWidth: 180 }}>
      {STATES.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
    </TextField>
  );

  const yr = (val, setter) => (
    <TextField size="small" label="Year" type="number" value={val}
               onChange={e => setter(+e.target.value)}
               inputProps={{ min: 2016, max: 2025 }} sx={{ width: 90 }} />
  );

  return (
    <Box>
      <Box mb={4}>
        <Typography variant="h4" sx={{ color: '#0F172A', mb: 0.5 }}>Exam Questions</Typography>
        <Typography variant="body2">
          All 7 mandatory questions answered live from PostgreSQL — click Run Query on each card.
        </Typography>
      </Box>

      <Grid container spacing={2.5}>

        <Grid item xs={12} md={6}>
          <QuestionCard tag="Q1" title="What is the earliest year in the complete dataset?"
            sql="MIN(year) FROM accidents"
            onRun={run('q1', api.mandatory.earliestYear)}
            loading={loading.q1} result={results.q1} error={errors.q1} />
        </Grid>

        <Grid item xs={12} md={6}>
          <QuestionCard tag="Q2" title="Total accidents in a state for a given year"
            sql="COUNT(*) WHERE state_ags = ? AND year = ?"
            onRun={run('q2', () => api.mandatory.accidentsByState({ state: s2, year: y2 }))}
            loading={loading.q2} result={results.q2} error={errors.q2}>
            <Box display="flex" gap={1.5} flexWrap="wrap">
              {sel('State', s2, setS2)}
              {yr(y2, setY2)}
            </Box>
          </QuestionCard>
        </Grid>

        <Grid item xs={12} md={6}>
          <QuestionCard tag="Q3" title="Earliest year with data for Nordrhein-Westfalen"
            sql="MIN(year) WHERE state_ags = '05'"
            onRun={run('q3', () => api.mandatory.earliestByState({ state: s3 }))}
            loading={loading.q3} result={results.q3} error={errors.q3}>
            {sel('State', s3, setS3)}
          </QuestionCard>
        </Grid>

        <Grid item xs={12} md={6}>
          <QuestionCard tag="Q4" title="Earliest year with data for Mecklenburg-Vorpommern"
            sql="MIN(year) WHERE state_ags = '13'"
            onRun={run('q4', () => api.mandatory.earliestByState({ state: s4 }))}
            loading={loading.q4} result={results.q4} error={errors.q4}>
            {sel('State', s4, setS4)}
          </QuestionCard>
        </Grid>

        <Grid item xs={12} md={6}>
          <QuestionCard tag="Q5" title="Accidents involving pedestrians — uses COUNT column"
            sql="COUNT(*) WHERE pedestrians > 0 AND state_ags = ? AND year = ?"
            onRun={run('q5', () => api.mandatory.pedestrianAccidents({ state: s5, year: y5 }))}
            loading={loading.q5} result={results.q5} error={errors.q5}>
            <Box display="flex" gap={1.5} flexWrap="wrap">
              {sel('State', s5, setS5)}
              {yr(y5, setY5)}
            </Box>
          </QuestionCard>
        </Grid>

        <Grid item xs={12} md={6}>
          <QuestionCard tag="Q6" title="Accident rate per 100k inhabitants — cross-source JOIN"
            sql="COUNT(a.id) / population * 100000  JOIN statistics"
            onRun={run('q6', () => api.mandatory.ratePer100k({ year: 2023 }))}
            loading={loading.q6} result={results.q6} error={errors.q6} />
        </Grid>

        <Grid item xs={12} md={6}>
          <QuestionCard tag="Q7" title="Fatal accidents (severity = 1) by state"
            sql="COUNT(*) WHERE severity = 1 GROUP BY state_ags"
            onRun={run('q7', () => api.mandatory.fatalByState({ year: 2023 }))}
            loading={loading.q7} result={results.q7} error={errors.q7} />
        </Grid>

      </Grid>
    </Box>
  );
}
