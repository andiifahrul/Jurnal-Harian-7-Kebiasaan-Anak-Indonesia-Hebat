import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import StudentJournalPage from './pages/StudentJournalPage';
import TeacherLoginPage from './pages/TeacherLoginPage';
import TeacherDashboardPage from './pages/TeacherDashboardPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<StudentJournalPage />} />
        <Route path="/login" element={<TeacherLoginPage />} />
        <Route path="/dashboard" element={<TeacherDashboardPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
