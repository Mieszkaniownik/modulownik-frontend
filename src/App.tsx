import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { Layout } from "./components/layout";
import {
  AlertsPage,
  ChatPage,
  DashboardPage,
  EventDetailPage,
  EventsPage,
  FoodSharingPage,
  ForgotPasswordPage,
  GroupsPage,
  IssuesPage,
  LeaderboardPage,
  LoginPage,
  MarketItemDetailPage,
  MarketplacePage,
  ModuleSpacePage,
  NotificationsPage,
  OnboardingPage,
  PostDetailPage,
  PostsPage,
  ProfilePage,
  RegisterPage,
  ResetPasswordPage,
  ReviewsPage,
  ServicesPage,
  SettingsPage,
  VerifyEmailPage,
} from "./pages";
import { useAuthStore } from "./stores";
import "./styles/atomic.css";

function LoadingScreen(): React.ReactNode {
  return (
    <div className="loading-screen">
      <div className="atomic-spinner">
        <div className="nucleus"></div>
        <div className="electron e1"></div>
        <div className="electron e2"></div>
        <div className="electron e3"></div>
      </div>
      <p>Powering up...</p>
    </div>
  );
}

function ProtectedRoute({
  children,
}: {
  children: React.ReactNode;
}): React.ReactNode {
  const { isAuthenticated, isLoading, user } = useAuthStore();

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user !== null && user.roomId == null) {
    return <Navigate to="/onboarding" replace />;
  }

  return children;
}

function OnboardingRoute({
  children,
}: {
  children: React.ReactNode;
}): React.ReactNode {
  const { isAuthenticated, isLoading } = useAuthStore();

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function AuthRoute({
  children,
}: {
  children: React.ReactNode;
}): React.ReactNode {
  const { isAuthenticated, isLoading } = useAuthStore();

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function App() {
  const initialize = useAuthStore((state) => state.initialize);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Auth Routes */}
        <Route
          path="/login"
          element={
            <AuthRoute>
              <LoginPage />
            </AuthRoute>
          }
        />
        <Route
          path="/register"
          element={
            <AuthRoute>
              <RegisterPage />
            </AuthRoute>
          }
        />
        <Route
          path="/verify-email"
          element={
            <AuthRoute>
              <VerifyEmailPage />
            </AuthRoute>
          }
        />
        <Route
          path="/forgot-password"
          element={
            <AuthRoute>
              <ForgotPasswordPage />
            </AuthRoute>
          }
        />
        <Route
          path="/reset-password"
          element={
            <AuthRoute>
              <ResetPasswordPage />
            </AuthRoute>
          }
        />

        {/* Onboarding (authenticated, but no room required) */}
        <Route
          path="/onboarding"
          element={
            <OnboardingRoute>
              <OnboardingPage />
            </OnboardingRoute>
          }
        />

        {/* Protected Routes with Layout */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="posts" element={<PostsPage />} />
          <Route path="posts/:id" element={<PostDetailPage />} />
          <Route path="events" element={<EventsPage />} />
          <Route path="events/:id" element={<EventDetailPage />} />
          <Route path="marketplace" element={<MarketplacePage />} />
          <Route path="marketplace/:id" element={<MarketItemDetailPage />} />
          <Route path="leaderboard" element={<LeaderboardPage />} />
          <Route path="chat" element={<ChatPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="module-space" element={<ModuleSpacePage />} />

          {/* Community Module Routes */}
          <Route path="services" element={<ServicesPage />} />
          <Route path="food-sharing" element={<FoodSharingPage />} />
          <Route path="issues" element={<IssuesPage />} />
          <Route path="reviews" element={<ReviewsPage />} />
          <Route path="groups" element={<GroupsPage />} />
          <Route path="alerts" element={<AlertsPage />} />
        </Route>

        {/* Catch all - redirect to home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
