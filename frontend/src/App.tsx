import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { RequireAdmin, RequireAuth } from "./components/auth/RequireAuth";
import { AppLayout } from "./components/layout/AppLayout";
import { AuthProvider } from "./contexts/AuthContext";
import { AdminEventsPage } from "./pages/AdminEventsPage";
import { EventDetailsPage } from "./pages/EventDetailsPage";
import { EventFormPage } from "./pages/EventFormPage";
import { EventsPage } from "./pages/EventsPage";
import { LoginPage } from "./pages/LoginPage";
import { MyBookingsPage } from "./pages/MyBookingsPage";
import { RegisterPage } from "./pages/RegisterPage";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
          </Route>
          <Route element={<RequireAuth />}>
            <Route element={<AppLayout />}>
              <Route index element={<EventsPage />} />
              <Route path="events/:id" element={<EventDetailsPage />} />
              <Route path="bookings" element={<MyBookingsPage />} />
              <Route element={<RequireAdmin />}>
                <Route path="admin/events" element={<AdminEventsPage />} />
                <Route path="admin/events/new" element={<EventFormPage />} />
                <Route path="admin/events/:id/edit" element={<EventFormPage />} />
              </Route>
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
