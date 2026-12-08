import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookAppointmentPage from './pages/BookAppointmentPage';
import MyAppointmentsPage from './pages/MyAppointmentsPage';

const DoctorPanel = lazy(() => import('./pages/DoctorPanel'));

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <NavBar />
        <Suspense
          fallback={
            <div className="container">
              <div className="state-panel">
                <div className="spinner" aria-hidden="true" />
                <span>Loading doctor tools...</span>
              </div>
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<LoginPage />} />
            <Route
              path="/book"
              element={
                <ProtectedRoute requiredRole="patient" redirectTo="/doctor">
                  <BookAppointmentPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-appointments"
              element={
                <ProtectedRoute requiredRole="patient" redirectTo="/doctor">
                  <MyAppointmentsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/doctor"
              element={
                <ProtectedRoute requiredRole="doctor" redirectTo="/my-appointments">
                  <DoctorPanel />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
