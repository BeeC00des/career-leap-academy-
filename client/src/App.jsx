import { Navigate, Route, Routes } from 'react-router-dom';
import Landing from './pages/Landing.jsx';
import Waitlist from './pages/Waitlist.jsx';
import Help from './pages/Help.jsx';
import { Privacy, Impressum } from './pages/Legal.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import Dashboard from './pages/Dashboard.jsx';
import { ProtectedRoute, GuestRoute } from './components/RouteGuards.jsx';
import { APP_ENABLED } from './config.js';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/waitlist" element={<Waitlist />} />
      <Route path="/info-session" element={<Waitlist type="info-session" />} />
      <Route path="/help" element={<Help />} />
      {/* Policy pages redirect home until their facts in data/legal.js are complete (drafts visible in dev). */}
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/cookies" element={<Navigate to="/privacy" replace />} />
      <Route path="/impressum" element={<Impressum />} />

      {/* Participant web app — kept for launch, hidden while APP_ENABLED is off. */}
      {APP_ENABLED && (
        <>
          <Route element={<GuestRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
          </Route>
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
          </Route>
        </>
      )}
      {/* Old sign-up links now lead to the waitlist instead of a dead page. */}
      {!APP_ENABLED && <Route path="/register" element={<Navigate to="/waitlist" replace />} />}

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
