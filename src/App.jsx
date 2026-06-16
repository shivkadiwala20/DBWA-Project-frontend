import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { theme } from './theme';
import AppShell      from './components/AppShell';
import DashboardPage from './pages/DashboardPage';
import MandatoryPage from './pages/MandatoryPage';
import AnalyticsPage from './pages/AnalyticsPage';
import SourcesPage   from './pages/SourcesPage';

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <AppShell>
          <Routes>
            <Route path="/"          element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/mandatory" element={<MandatoryPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/sources"   element={<SourcesPage />} />
          </Routes>
        </AppShell>
      </BrowserRouter>
    </ThemeProvider>
  );
}
