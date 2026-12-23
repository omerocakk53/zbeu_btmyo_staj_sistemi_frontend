import { BrowserRouter, Route, Routes } from 'react-router-dom';
import CorporateHeader from './components/CorporateHeader.jsx';
import CorporateFooter from './components/CorporateFooter.jsx';
import HomePage from './pages/HomePage.jsx';
import AnnouncementsPage from './pages/AnnouncementsPage.jsx';
import AnnouncementDetailPage from './pages/AnnouncementDetailPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-ground text-ink flex flex-col">
        <CorporateHeader />
        <div className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/duyurular" element={<AnnouncementsPage />} />
            <Route path="/duyurular/:id" element={<AnnouncementDetailPage />} />
            <Route path="/hakkinda" element={<AboutPage />} />
            <Route path="/giris" element={<LoginPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </div>
        <CorporateFooter />
      </div>
    </BrowserRouter>
  );
}
