import { Card, CardContent, Typography, Box, Skeleton } from '@mui/material';

export default function StatCard({ label, value, icon, color = '#4F46E5', bg = '#EEF2FF', loading, sub }) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
          <Box sx={{
            bgcolor: bg, color, borderRadius: 2.5,
            width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 22,
          }}>
            {icon}
          </Box>
        </Box>

        {loading ? (
          <Skeleton width={100} height={40} />
        ) : (
          <Typography variant="h4" sx={{ color: '#0F172A', fontWeight: 800, fontSize: '1.75rem', lineHeight: 1 }}>
            {typeof value === 'number' ? value.toLocaleString('de-DE') : (value ?? '—')}
          </Typography>
        )}

        <Typography variant="body2" sx={{ color: '#64748B', mt: 0.75, fontWeight: 500, fontSize: '0.813rem' }}>
          {label}
        </Typography>

        {sub && !loading && (
          <Typography sx={{ color, fontSize: '0.72rem', fontWeight: 600, mt: 0.5 }}>
            {sub}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}
