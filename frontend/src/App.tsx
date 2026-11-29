import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { WorkspaceLayout } from "./layouts/WorkspaceLayout";
import { LoginPage } from "./pages/auth/LoginPage";
import { RegisterPage } from "./pages/auth/RegisterPage";
import { ForgotPasswordPage } from "./pages/auth/ForgotPasswordPage";
import { ResetPasswordPage } from "./pages/auth/ResetPasswordPage";
import { DashboardPage } from "./pages/DashboardPage";
import { SettingsPage } from "./pages/SettingsPage";
import { SectionPlaceholderPage } from "./pages/SectionPlaceholderPage";

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<WorkspaceLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route
                path="/projects"
                element={
                  <SectionPlaceholderPage
                    title="Projects"
                    description="Create and manage TaskFlow projects with progress tracking (implemented in Phase 4)."
                    phaseLabel="Phase 4 — Core Application"
                  />
                }
              />
              <Route
                path="/tasks"
                element={
                  <SectionPlaceholderPage
                    title="Tasks"
                    description="Create, assign, and update task statuses across your projects (implemented in Phase 4)."
                    phaseLabel="Phase 4 — Core Application"
                  />
                }
              />
              <Route
                path="/team"
                element={
                  <SectionPlaceholderPage
                    title="Team Members"
                    description="Manage project collaborators and task assignees (implemented in Phase 4)."
                    phaseLabel="Phase 4 — Core Application"
                  />
                }
              />
              <Route
                path="/notifications"
                element={
                  <SectionPlaceholderPage
                    title="Notifications"
                    description="View task updates and adaptive skill-level transition explanations (implemented in Phase 4 & 5)."
                    phaseLabel="Phase 4 & 5"
                  />
                }
              />
              <Route
                path="/analytics"
                element={
                  <SectionPlaceholderPage
                    title="Learning & Skill Analytics"
                    description="Inspect your composite skill signals, progression history, and tutorial metrics (implemented in Phase 6)."
                    phaseLabel="Phase 6 — Analytics"
                  />
                }
              />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
export default App;
