import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { ProtectedRoute, SessionGuard, RoleGuard } from '@/components/guards/RouteGuards';
import { LoginPage } from '@/pages/LoginPage';
import { OverviewPage } from '@/pages/OverviewPage';
import { TodayCardPage } from '@/pages/TodayCardPage';
import { ProofWallPage } from '@/pages/ProofWallPage';
import { ArchivePage } from '@/pages/ArchivePage';
import { SubscribersPage } from '@/pages/SubscribersPage';
import { WaitlistPage } from '@/pages/WaitlistPage';
import { ContactsPage } from '@/pages/ContactsPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { SecurityCenterPage } from '@/pages/SecurityCenterPage';
import { AuditLogPage } from '@/pages/AuditLogPage';

function wrap(el: React.ReactNode, context: string) {
  return <ErrorBoundary context={context}>{el}</ErrorBoundary>;
}

export function App() {
  return (
    <ErrorBoundary context="App">
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<LoginPage />} />

          {/* Dashboard — protected + session-validated */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <SessionGuard>
                  <DashboardLayout />
                </SessionGuard>
              </ProtectedRoute>
            }
          >
            <Route index element={wrap(<OverviewPage />, 'Overview')} />

            <Route path="card" element={
              <RoleGuard permission="view:card">
                {wrap(<TodayCardPage />, 'TodayCard')}
              </RoleGuard>
            } />

            <Route path="proof" element={
              <RoleGuard permission="view:proof">
                {wrap(<ProofWallPage />, 'ProofWall')}
              </RoleGuard>
            } />

            <Route path="archive" element={
              <RoleGuard permission="view:archive">
                {wrap(<ArchivePage />, 'Archive')}
              </RoleGuard>
            } />

            <Route path="subscribers" element={
              <RoleGuard permission="view:subscribers">
                {wrap(<SubscribersPage />, 'Subscribers')}
              </RoleGuard>
            } />

            <Route path="waitlist" element={
              <RoleGuard permission="view:waitlist">
                {wrap(<WaitlistPage />, 'Waitlist')}
              </RoleGuard>
            } />

            <Route path="contacts" element={
              <RoleGuard permission="view:contacts">
                {wrap(<ContactsPage />, 'Contacts')}
              </RoleGuard>
            } />

            <Route path="security" element={
              <RoleGuard permission="view:security">
                {wrap(<SecurityCenterPage />, 'SecurityCenter')}
              </RoleGuard>
            } />

            <Route path="audit" element={
              <RoleGuard permission="view:audit">
                {wrap(<AuditLogPage />, 'AuditLog')}
              </RoleGuard>
            } />

            <Route path="settings" element={
              <RoleGuard permission="manage:settings">
                {wrap(<SettingsPage />, 'Settings')}
              </RoleGuard>
            } />
          </Route>

          {/* Fallbacks */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
