import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import CorporateHeader from './components/CorporateHeader.jsx';
import CorporateFooter from './components/CorporateFooter.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import HomePage from './pages/HomePage.jsx';
import AnnouncementsPage from './pages/AnnouncementsPage.jsx';
import AnnouncementDetailPage from './pages/AnnouncementDetailPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import StudentOverview from './pages/student/StudentOverview.jsx';
import StudentApplication from './pages/student/StudentApplication.jsx';
import StudentDiary from './pages/student/StudentDiary.jsx';
import StudentRequests from './pages/student/StudentRequests.jsx';
import StudentNotifications from './pages/student/StudentNotifications.jsx';
import AdvisorOverview from './pages/advisor/AdvisorOverview.jsx';
import AdvisorApplications from './pages/advisor/AdvisorApplications.jsx';
import AdvisorDiaries from './pages/advisor/AdvisorDiaries.jsx';
import AdvisorRequests from './pages/advisor/AdvisorRequests.jsx';
import AdminOverview from './pages/admin/AdminOverview.jsx';
import AdminApplications from './pages/admin/AdminApplications.jsx';
import AdminSgk from './pages/admin/AdminSgk.jsx';
import AdminPeriods from './pages/admin/AdminPeriods.jsx';
import AdminAnnouncements from './pages/admin/AdminAnnouncements.jsx';
import AdminUsers from './pages/admin/AdminUsers.jsx';
import SGKOverview from './pages/sgk/SGKOverview.jsx';
import StudentDocuments from './pages/student/StudentDocuments.jsx';
import AdvisorDocuments from './pages/advisor/AdvisorDocuments.jsx';
import AdminTemplates from './pages/admin/AdminTemplates.jsx';
import EmployerEvaluationPage from './pages/EmployerEvaluationPage.jsx';

function RoleRedirect() {
  const { user } = useAuth();
  const map = { student: '/ogrenci', advisor: '/danisman', admin: '/yonetim', universitesgksorumlusu: '/sgk-sorumlu' };
  return <Navigate to={map[user?.role] || '/giris'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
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
              <Route path="/isyeri-degerlendirme/:token" element={<EmployerEvaluationPage />} />
              <Route path="/panel" element={<ProtectedRoute><RoleRedirect /></ProtectedRoute>} />

              <Route path="/ogrenci" element={<ProtectedRoute roles={['student']}><DashboardLayout /></ProtectedRoute>}>
                <Route index element={<StudentOverview />} />
                <Route path="basvuru" element={<StudentApplication />} />
                <Route path="belgeler" element={<StudentDocuments />} />
                <Route path="defter" element={<StudentDiary />} />
                <Route path="talepler" element={<StudentRequests />} />
                <Route path="bildirimler" element={<StudentNotifications />} />
              </Route>

              <Route path="/danisman" element={<ProtectedRoute roles={['advisor']}><DashboardLayout /></ProtectedRoute>}>
                <Route index element={<AdvisorOverview />} />
                <Route path="basvurular" element={<AdvisorApplications />} />
                <Route path="belgeler" element={<AdvisorDocuments />} />
                <Route path="defterler" element={<AdvisorDiaries />} />
                <Route path="talepler" element={<AdvisorRequests />} />
              </Route>

              <Route path="/yonetim" element={<ProtectedRoute roles={['admin']}><DashboardLayout /></ProtectedRoute>}>
                <Route index element={<AdminOverview />} />
                <Route path="kullanicilar" element={<AdminUsers />} />
                <Route path="basvurular" element={<AdminApplications />} />
                <Route path="sablonlar" element={<AdminTemplates />} />
                <Route path="sgk" element={<AdminSgk />} />
                <Route path="donemler" element={<AdminPeriods />} />
                <Route path="duyurular" element={<AdminAnnouncements />} />
              </Route>

              <Route path="/sgk-sorumlu" element={<ProtectedRoute roles={['universitesgksorumlusu']}><DashboardLayout /></ProtectedRoute>}>
                <Route index element={<SGKOverview />} />
              </Route>

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </div>
          <CorporateFooter />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
