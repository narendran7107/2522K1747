import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { DashboardPage } from './pages/DashboardPage';
import { EncyclopediaPage } from './pages/EncyclopediaPage';
import { IdentifyPage } from './pages/IdentifyPage';
import { PreventionPage } from './pages/PreventionPage';
import { RoomsPage } from './pages/RoomsPage';
import { SettingsPage } from './pages/SettingsPage';
import { SightingsPage } from './pages/SightingsPage';
import { TreatmentsPage } from './pages/TreatmentsPage';

export function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/identify" element={<IdentifyPage />} />
        <Route path="/sightings" element={<SightingsPage />} />
        <Route path="/treatments" element={<TreatmentsPage />} />
        <Route path="/prevention" element={<PreventionPage />} />
        <Route path="/rooms" element={<RoomsPage />} />
        <Route path="/encyclopedia" element={<EncyclopediaPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Routes>
    </Layout>
  );
}
