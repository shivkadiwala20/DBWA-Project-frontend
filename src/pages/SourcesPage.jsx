import { useEffect, useState } from 'react';
import {
  Box, Typography, Card, CardContent,
  Table, TableHead, TableBody, TableRow, TableCell,
  TableContainer, Chip, Link, Alert, Skeleton,
} from '@mui/material';
import StorageRoundedIcon  from '@mui/icons-material/StorageRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import { api } from '../api/client';

const STATUS = {
  success: { label: 'Success', color: 'success' },
  error:   { label: 'Error',   color: 'error' },
  running: { label: 'Running', color: 'info' },
  pending: { label: 'Pending', color: 'default' },
};

export default function SourcesPage() {
  const [sources, setSources] = useState([]);
  const [health,  setHealth]  = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  useEffect(() => {
    Promise.all([api.sources.list(), api.sources.health()])
      .then(([s, h]) => { setSources(s.sources || []); setHealth(h); })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Box>
      <Box mb={4}>
        <Typography variant="h4" sx={{ color: '#0F172A', mb: 0.5 }}>Data Sources</Typography>
        <Typography variant="body2">Provenance for every imported dataset</Typography>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {/* Health strip */}
      {health && (
        <Box sx={{
          bgcolor: '#ECFDF5', border: '1px solid #A7F3D0', borderRadius: 2,
          px: 3, py: 2, mb: 3, display: 'flex', alignItems: 'center', gap: 2,
        }}>
          <CheckCircleRoundedIcon sx={{ color: '#059669' }} />
          <Box>
            <Typography sx={{ fontWeight: 700, color: '#065F46', fontSize: '0.875rem' }}>
              Database online — {health.total_accidents?.toLocaleString('de-DE')} accidents loaded
            </Typography>
            <Typography sx={{ fontSize: '0.75rem', color: '#047857' }}>
              API responding normally at localhost:8000
            </Typography>
          </Box>
        </Box>
      )}

      {/* License card */}
      <Card sx={{ mb: 3, border: '1px solid #C7D2FE', bgcolor: '#EEF2FF' }}>
        <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
          <Typography sx={{ fontWeight: 700, color: '#4338CA', fontSize: '0.813rem', mb: 0.5 }}>
            Open Data License
          </Typography>
          <Typography sx={{ fontSize: '0.875rem', color: '#3730A3', fontWeight: 600 }}>
            dl-de/by-2-0 — Datenlizenz Deutschland – Namensnennung – Version 2.0
          </Typography>
          <Typography sx={{ fontSize: '0.75rem', color: '#6366F1', mt: 0.5 }}>
            Source: Statistische Ämter des Bundes und der Länder, Unfallatlas
          </Typography>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>File</TableCell>
                <TableCell align="right">Loaded</TableCell>
                <TableCell align="right">Skipped</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Retrieved</TableCell>
                <TableCell>Source</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 7 }).map((_, j) => (
                      <TableCell key={j}><Skeleton height={20} /></TableCell>
                    ))}
                  </TableRow>
                ))
              ) : sources.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} sx={{ textAlign: 'center', py: 6, color: '#94A3B8' }}>
                    <StorageRoundedIcon sx={{ fontSize: 32, mb: 1, display: 'block', mx: 'auto', opacity: 0.4 }} />
                    No data sources yet. Run the ETL pipeline first.
                  </TableCell>
                </TableRow>
              ) : sources.map(s => {
                const st = STATUS[s.status] || STATUS.pending;
                return (
                  <TableRow key={s.id} hover sx={{ '&:last-child td': { border: 0 } }}>
                    <TableCell>
                      <Typography sx={{ fontWeight: 600, fontSize: '0.875rem', color: '#0F172A' }}>
                        {s.name}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography sx={{ fontFamily: 'monospace', fontSize: '0.75rem', color: '#64748B', bgcolor: '#F8FAFC', px: 1, py: 0.25, borderRadius: 1, display: 'inline' }}>
                        {s.file_name}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography sx={{ fontWeight: 700, color: '#059669', fontSize: '0.875rem' }}>
                        {s.records_loaded?.toLocaleString('de-DE') ?? '—'}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography sx={{ color: '#94A3B8', fontSize: '0.875rem' }}>
                        {s.records_skipped?.toLocaleString('de-DE') ?? '—'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip label={st.label} color={st.color} size="small" />
                    </TableCell>
                    <TableCell>
                      <Typography sx={{ fontSize: '0.813rem', color: '#64748B', whiteSpace: 'nowrap' }}>
                        {s.retrieved_at
                          ? new Date(s.retrieved_at).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })
                          : '—'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {s.origin_url ? (
                        <Link href={s.origin_url} target="_blank" rel="noopener"
                              sx={{ fontSize: '0.813rem', color: '#4F46E5', fontWeight: 600 }}>
                          Open ↗
                        </Link>
                      ) : '—'}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
}
