import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Activities from './pages/Activities';
import Awards from './pages/Awards';
import Skills from './pages/Skills';
import Colleges from './pages/Colleges';
import CollegeDetail from './pages/CollegeDetail';
import Opportunities from './pages/Opportunities';
import Portfolio from './pages/Portfolio';
import Narrative from './pages/Narrative';
import Advisor from './pages/Advisor';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="profile" element={<Profile />} />
        <Route path="activities" element={<Activities />} />
        <Route path="awards" element={<Awards />} />
        <Route path="skills" element={<Skills />} />
        <Route path="colleges" element={<Colleges />} />
        <Route path="colleges/:id" element={<CollegeDetail />} />
        <Route path="opportunities" element={<Opportunities />} />
        <Route path="portfolio" element={<Portfolio />} />
        <Route path="narrative" element={<Narrative />} />
        <Route path="advisor" element={<Advisor />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
