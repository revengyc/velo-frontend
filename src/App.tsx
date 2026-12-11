import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './app/AuthContext';
import { ToastProvider } from './app/ToastContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PageSkeleton } from './components/Skeleton';
import { MainLayout } from './layouts/MainLayout';
import { ProtectedRoute } from './routes/ProtectedRoute';

const EventsDiscoveryPage = lazy(() => import('./pages/EventsDiscoveryPage'));
const EventDetailsPage = lazy(() => import('./pages/EventDetailsPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const UserDashboardPage = lazy(() => import('./pages/UserDashboardPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const OrganizerDashboardPage = lazy(() => import('./pages/OrganizerDashboardPage'));
const OrganizerEventFormPage = lazy(() => import('./pages/OrganizerEventFormPage'));
const OrganizerAttendeesPage = lazy(() => import('./pages/OrganizerAttendeesPage'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'));
const UnauthorizedPage = lazy(() => import('./pages/UnauthorizedPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <AuthProvider>
            <BrowserRouter>
              <Suspense fallback={<PageSkeleton />}>
                <Routes>
                  <Route element={<MainLayout />}>
                    <Route path="/" element={<EventsDiscoveryPage />} />
                    <Route path="/events/:id" element={<EventDetailsPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/unauthorized" element={<UnauthorizedPage />} />

                    <Route element={<ProtectedRoute />}>
                      <Route path="/dashboard" element={<UserDashboardPage />} />
                      <Route path="/profile" element={<ProfilePage />} />
                    </Route>

                    <Route element={<ProtectedRoute allowedRoles={['organizer', 'admin']} />}>
                      <Route path="/organizer" element={<OrganizerDashboardPage />} />
                      <Route path="/organizer/events/new" element={<OrganizerEventFormPage />} />
                      <Route path="/organizer/events/:id/edit" element={<OrganizerEventFormPage />} />
                      <Route
                        path="/organizer/events/:id/attendees"
                        element={<OrganizerAttendeesPage />}
                      />
                    </Route>

                    <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                      <Route path="/admin" element={<AdminDashboardPage />} />
                    </Route>

                    <Route path="*" element={<NotFoundPage />} />
                  </Route>
                </Routes>
              </Suspense>
            </BrowserRouter>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
