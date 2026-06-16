import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Box, Drawer, AppBar, Toolbar, Typography,
  List, ListItemButton, ListItemIcon, ListItemText,
  IconButton, Tooltip, Divider, Badge,
} from '@mui/material';
import DashboardRoundedIcon   from '@mui/icons-material/DashboardRounded';
import QuizRoundedIcon        from '@mui/icons-material/QuizRounded';
import BarChartRoundedIcon    from '@mui/icons-material/BarChartRounded';
import StorageRoundedIcon     from '@mui/icons-material/StorageRounded';
import MenuOpenRoundedIcon    from '@mui/icons-material/MenuOpenRounded';
import MenuRoundedIcon        from '@mui/icons-material/MenuRounded';
import DirectionsCarRoundedIcon from '@mui/icons-material/DirectionsCarRounded';
import ApiRoundedIcon         from '@mui/icons-material/ApiRounded';

const SIDEBAR_W  = 240;
const COLLAPSED_W = 64;

const NAV = [
  { label: 'Dashboard',      path: '/dashboard', icon: <DashboardRoundedIcon />,  desc: 'Overview & KPIs' },
  { label: 'Exam Questions', path: '/mandatory', icon: <QuizRoundedIcon />,       desc: 'All 7 questions' },
  { label: 'Analytics',      path: '/analytics', icon: <BarChartRoundedIcon />,   desc: 'Charts & trends' },
  { label: 'Data Sources',   path: '/sources',   icon: <StorageRoundedIcon />,    desc: 'Provenance' },
];

export default function AppShell({ children }) {
  const [open, setOpen] = useState(true);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const w = open ? SIDEBAR_W : COLLAPSED_W;

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <Box
        sx={{
          width: w,
          flexShrink: 0,
          bgcolor: '#0F172A',
          color: '#fff',
          display: 'flex',
          flexDirection: 'column',
          position: 'fixed',
          top: 0, left: 0, bottom: 0,
          zIndex: 1200,
          transition: 'width 0.2s ease',
          overflow: 'hidden',
        }}
      >
        {/* Logo */}
        <Box sx={{ px: open ? 2.5 : 1, py: 2.5, display: 'flex', alignItems: 'center', gap: 1.5, minHeight: 64 }}>
          <Box sx={{
            bgcolor: '#4F46E5', borderRadius: 2,
            width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            <DirectionsCarRoundedIcon sx={{ fontSize: 20, color: '#fff' }} />
          </Box>
          {open && (
            <Box>
              <Typography variant="subtitle1" sx={{ color: '#F1F5F9', lineHeight: 1.2, fontWeight: 700, fontSize: '0.875rem' }}>
                Unfallatlas
              </Typography>
              <Typography sx={{ color: '#64748B', fontSize: '0.7rem', fontWeight: 500 }}>
                Germany · 2021–2023
              </Typography>
            </Box>
          )}
        </Box>

        <Divider sx={{ borderColor: '#1E293B' }} />

        {/* Nav */}
        <List sx={{ px: 1, py: 1.5, flexGrow: 1 }} disablePadding>
          {NAV.map(item => {
            const active = pathname === item.path;
            return (
              <Tooltip key={item.path} title={!open ? item.label : ''} placement="right">
                <ListItemButton
                  onClick={() => navigate(item.path)}
                  sx={{
                    borderRadius: 2,
                    mb: 0.5,
                    px: open ? 1.5 : 1.25,
                    py: 1,
                    minHeight: 44,
                    bgcolor: active ? '#4F46E5' : 'transparent',
                    '&:hover': { bgcolor: active ? '#4F46E5' : '#1E293B' },
                    transition: 'all 0.15s ease',
                  }}
                >
                  <ListItemIcon sx={{ minWidth: open ? 36 : 'auto', color: active ? '#fff' : '#94A3B8' }}>
                    {item.icon}
                  </ListItemIcon>
                  {open && (
                    <ListItemText
                      primary={item.label}
                      primaryTypographyProps={{
                        fontSize: '0.875rem',
                        fontWeight: active ? 700 : 500,
                        color: active ? '#fff' : '#CBD5E1',
                      }}
                    />
                  )}
                </ListItemButton>
              </Tooltip>
            );
          })}
        </List>

        <Divider sx={{ borderColor: '#1E293B' }} />

        {/* Schema badge */}
        {open && (
          <Box sx={{ px: 2.5, py: 2 }}>
            <Box sx={{ bgcolor: '#1E293B', borderRadius: 2, px: 1.5, py: 1 }}>
              <Typography sx={{ color: '#64748B', fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700 }}>
                Schema
              </Typography>
              <Typography sx={{ color: '#818CF8', fontSize: '0.75rem', fontWeight: 600, mt: 0.25 }}>
                Participant Count
              </Typography>
              <Typography sx={{ color: '#475569', fontSize: '0.65rem', mt: 0.25 }}>
                dl-de/by-2-0
              </Typography>
            </Box>
          </Box>
        )}

        {/* Collapse toggle */}
        <Box sx={{ px: 1, pb: 2 }}>
          <IconButton
            onClick={() => setOpen(o => !o)}
            sx={{ color: '#64748B', width: '100%', borderRadius: 2, '&:hover': { bgcolor: '#1E293B', color: '#CBD5E1' } }}
          >
            {open ? <MenuOpenRoundedIcon /> : <MenuRoundedIcon />}
          </IconButton>
        </Box>
      </Box>

      {/* Main content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          ml: `${w}px`,
          transition: 'margin 0.2s ease',
          bgcolor: 'background.default',
          minHeight: '100vh',
        }}
      >
        {/* Top bar */}
        <Box sx={{
          px: 4, py: 2,
          bgcolor: '#fff',
          borderBottom: '1px solid #E2E8F0',
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          position: 'sticky', top: 0, zIndex: 100,
        }}>
          <Typography variant="caption" sx={{ color: '#94A3B8', fontSize: '0.75rem' }}>
            Open Data Integration · German Road Accidents
          </Typography>
          <Box sx={{ ml: 'auto', display: 'flex', gap: 1, alignItems: 'center' }}>
            <Box sx={{
              bgcolor: '#F0FDF4', color: '#166534', fontSize: '0.7rem',
              fontWeight: 700, px: 1.5, py: 0.5, borderRadius: 6,
              border: '1px solid #BBF7D0',
            }}>
              API LIVE
            </Box>
            <Box sx={{
              bgcolor: '#EEF2FF', color: '#4338CA', fontSize: '0.7rem',
              fontWeight: 700, px: 1.5, py: 0.5, borderRadius: 6,
              border: '1px solid #C7D2FE',
            }}>
              279k accidents
            </Box>
            <Tooltip title="Open Swagger / OpenAPI docs">
              <Box
                component="a"
                href="http://localhost:8000/api/docs"
                target="_blank"
                rel="noopener noreferrer"
                sx={{
                  display: 'flex', alignItems: 'center', gap: 0.75,
                  bgcolor: '#0F172A', color: '#fff', fontSize: '0.7rem',
                  fontWeight: 700, px: 1.5, py: 0.6, borderRadius: 6,
                  textDecoration: 'none', border: '1px solid #334155',
                  '&:hover': { bgcolor: '#1E293B' },
                  transition: 'background 0.15s ease',
                }}
              >
                <ApiRoundedIcon sx={{ fontSize: 14 }} />
                API Docs
              </Box>
            </Tooltip>
          </Box>
        </Box>

        {/* Page content */}
        <Box sx={{ p: 4 }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}
