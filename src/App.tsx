/**
 * App.tsx
 * 
 * Main application entry point.
 * Wraps the app with LookupProvider for global lookup data access.
 * All routes are defined here.
 */

import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { LookupProvider } from "@/contexts/LookupContext";

// ─── Page Imports ────────────────────────────────────────────────────
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import Certification from "./pages/Certification";
import TrainingAttended from "./pages/TrainingAttended";
import TrainingImparted from "./pages/TrainingImparted";
import ProjectRollOn from "./pages/ProjectRollOn";
import ProjectRollOff from "./pages/ProjectRollOff";
import TeamMovement from "./pages/TeamMovement";
import Registration from "./pages/Registration";
import EmployeeSearch from "./pages/EmployeeSearch";
import NotFound from "./pages/NotFound";

// Report Pages
import EmployeeReport from "./pages/reports/EmployeeReport";
import RollOnOffReport from "./pages/reports/RollOnOffReport";
import CertificationReport from "./pages/reports/CertificationReport";
import TrainingReport from "./pages/reports/TrainingReport";
import TeamExperienceReport from "./pages/reports/TeamExperienceReport";

// Admin Pages
import AdminEmployeeData from "./pages/admin/AdminEmployeeData";
import AdminLookupManager from "./pages/admin/AdminLookupManager";
import AdminSettings from "./pages/admin/AdminSettings";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        {/* LookupProvider wraps Layout so lookup data is available on all pages */}
        <LookupProvider>
          <Layout>
            <Routes>
              {/* ─── Main Routes ──────────────────────────────── */}
              <Route path="/" element={<Dashboard />} />
              <Route path="/employee-search" element={<EmployeeSearch />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/certification" element={<Certification />} />

              {/* ─── Training Routes ──────────────────────────── */}
              <Route path="/training/attended" element={<TrainingAttended />} />
              <Route path="/training/imparted" element={<TrainingImparted />} />

              {/* ─── Project Management Routes ────────────────── */}
              <Route path="/project/roll-on" element={<ProjectRollOn />} />
              <Route path="/project/roll-off" element={<ProjectRollOff />} />
              <Route path="/team-movement" element={<TeamMovement />} />

              {/* ─── Report Routes ────────────────────────────── */}
              <Route path="/reports/employee" element={<EmployeeReport />} />
              <Route path="/reports/rollon-rolloff" element={<RollOnOffReport />} />
              <Route path="/reports/certification" element={<CertificationReport />} />
              <Route path="/reports/training" element={<TrainingReport />} />
              <Route path="/reports/team-experience" element={<TeamExperienceReport />} />

              {/* ─── Admin Routes ─────────────────────────────── */}
              <Route path="/admin/employee-data" element={<AdminEmployeeData />} />
              <Route path="/admin/lookup-manager" element={<AdminLookupManager />} />
              <Route path="/admin/settings" element={<AdminSettings />} />

              {/* ─── Utility Routes ───────────────────────────── */}
              <Route path="/registration" element={<Registration />} />

              {/* ─── Catch-All ────────────────────────────────── */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Layout>
        </LookupProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
