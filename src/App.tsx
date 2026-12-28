import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { ToastContainer } from './components/ui/ToastContainer';
import { LandingPage } from './pages/LandingPage';
import { ResetPage } from './pages/ResetPage';
import { TimelinePage } from './pages/TimelinePage';
import { BlueprintPage } from './pages/BlueprintPage';
import { MissionsPage } from './pages/MissionsPage';
import { ProgressPage } from './pages/ProgressPage';
import { WeeklyReviewPage } from './pages/WeeklyReviewPage';
import { SettingsPage } from './pages/SettingsPage';

export function App() {
  return (
    <BrowserRouter>
      <AppShell>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/reset" element={<ResetPage />} />
          <Route path="/timeline" element={<TimelinePage />} />
          <Route path="/blueprint" element={<BlueprintPage />} />
          <Route path="/missions" element={<MissionsPage />} />
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="/review" element={<WeeklyReviewPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppShell>
      <ToastContainer />
    </BrowserRouter>
  );
}

export default App;
