import React, { useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { useAuth } from '../../hooks/useAuth';

const DashboardLayout = ({ vehicles = [] }) => {
  const { isAuthenticated, loading } = useAuth();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(true); // keep open by default for premium look
  const location = useLocation();
  const isHistoryPage = location.pathname.endsWith('/history');

  if (loading) {
    return (
      <div className="loading-screen" style={{ background: 'var(--bg-base)' }}>
        <div className="spinner" />
        <div style={{ textAlign: 'center', marginTop: '12px' }}>
          <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}>
            School Bus Management Platform
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Restoring session...
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      background: 'var(--bg-base)',
      overflow: 'hidden',
    }}>
      <Topbar
        onMenuClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
        vehicles={vehicles}
      />

      <div style={{ display: 'flex', flex: 1, minHeight: 0, overflow: 'hidden' }}>
        {!isHistoryPage && (
          <Sidebar
            isOpen={mobileSidebarOpen}
            toggleMobileSidebar={setMobileSidebarOpen}
          />
        )}

        <main style={{ flex: 1, overflowY: 'auto', background: 'var(--bg-base)', position: 'relative', padding: '24px' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
