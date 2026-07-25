import React, { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Building,
  UserCheck,
  Users,
  Bus,
  Car,
  BadgeIcon,
  GraduationCap,
  Route as RouteIcon,
  MapPin,
  Map,
  Bell,
  BarChart,
  Settings,
  ClipboardList,
  LogOut,
  ShieldAlert,
  Cpu,
  FileText,
  RefreshCw,
  PlusCircle,
  MessageSquare,
  Shield,
  Archive
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const Sidebar = ({ isOpen, toggleMobileSidebar }) => {
  const { user, logout, restoreAdmin, hasAdminSession } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const isSuperOrDealer = user?.role === 'superadmin' || user?.role === 'dealer';
  const isSchoolAdmin = user?.role === 'school_admin' || user?.role === 'principal';

  // Super Admin / Dealer nav — platform management only
  const superAdminNav = [
    {
      label: 'Main Menu',
      items: [
        { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { name: 'Users', path: '/admin/users', icon: Users },
      ],
    },
    {
      label: 'Device & Platform',
      items: [
        { name: 'Organisation List', path: '/admin/organizations', icon: Building },
        { name: 'Schools', path: '/schools', icon: GraduationCap },
        { name: 'Devices List', path: '/admin/devices', icon: Cpu },
        { name: 'Onboard Device', path: '/onBoardDevice', icon: PlusCircle },
        { name: 'Vehicles Admin', path: '/admin/vehicles', icon: Bus },
        { name: 'Groups', path: '/admin/groups', icon: Users },
      ]
    },
    {
      label: 'Transport & Fleet',
      items: [
        { name: 'Bus Management', path: '/buses', icon: Bus },
        { name: 'Drivers', path: '/drivers', icon: Car },
        { name: 'Bus Attendants', path: '/attendants', icon: BadgeIcon },
        { name: 'Routes', path: '/routes', icon: RouteIcon },
        { name: 'Bus Stops', path: '/stops', icon: MapPin },
      ]
    },
    {
      label: 'Stakeholders',
      items: [
        { name: 'Students', path: '/students', icon: GraduationCap },
        { name: 'Parents', path: '/parents', icon: Users },
        { name: 'Parent Complaints', path: '/complaints', icon: MessageSquare },
      ]
    },
    {
      label: 'Operations',
      items: [
        { name: 'Live Tracking', path: '/tracking', icon: Map },
        { name: 'Notifications', path: '/notifications', icon: Bell },
        { name: 'Reports', path: '/reports', icon: BarChart },
      ]
    },
    {
      label: 'Billing & Compliance',
      items: [
        { name: 'Billing', path: '/admin/billing', icon: FileText },
        { name: 'Audit Logs', path: '/audit-logs', icon: ClipboardList },
        { name: 'Archived Audit Logs', path: '/audit-logs/archived', icon: Archive },
      ]
    }
  ];

  // School Admin / Principal nav — school operations only
  const schoolAdminNav = [
    {
      label: 'Main Menu',
      items: [
        { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
      ],
    },
    {
      label: 'Transport & Fleet',
      items: [
        { name: 'Bus Management', path: '/buses', icon: Bus },
        { name: 'Drivers', path: '/drivers', icon: Car },
        { name: 'Bus Attendants', path: '/attendants', icon: BadgeIcon },
        { name: 'Routes', path: '/routes', icon: RouteIcon },
        { name: 'Bus Stops', path: '/stops', icon: MapPin },
      ]
    },
    {
      label: 'Stakeholders',
      items: [
        { name: 'Students', path: '/students', icon: GraduationCap },
        { name: 'Parents', path: '/parents', icon: Users },
        { name: 'Parent Complaints', path: '/complaints', icon: MessageSquare },
      ]
    },
    {
      label: 'Operations',
      items: [
        { name: 'Live Tracking', path: '/tracking', icon: Map },
        { name: 'Notifications', path: '/notifications', icon: Bell },
        { name: 'Reports', path: '/reports', icon: BarChart },
      ]
    },
    {
      label: 'System',
      items: [
        { name: 'Settings', path: '/settings', icon: Settings },
        { name: 'Audit Logs', path: '/audit-logs', icon: ClipboardList },
        { name: 'Archived Audit Logs', path: '/audit-logs/archived', icon: Archive },
      ]
    }
  ];

  // Parent nav — dedicated simplified portal
  const parentNav = [
    {
      label: 'Parent Portal',
      items: [
        { name: 'My Children & Bus', path: '/dashboard', icon: LayoutDashboard },
        { name: 'Live Tracking Map', path: '/tracking', icon: Map },
      ],
    },
    {
      label: 'Notifications',
      items: [
        { name: 'Alerts & Messages', path: '/parent/notifications', icon: Bell },
      ]
    },
    {
      label: 'My Account',
      items: [
        { name: 'My Profile', path: '/parent/profile', icon: UserCheck },
        { name: 'Feedback & Complaints', path: '/parent/complaints', icon: ClipboardList },
      ]
    }
  ];

  const isParent = user?.role === 'parent';
  const navGroups = isParent ? parentNav : isSuperOrDealer ? superAdminNav : isSchoolAdmin ? schoolAdminNav : defaultNav;

  const handleRestoreAdmin = async () => {
    const res = await restoreAdmin();
    if (res.success) {
      navigate('/users');
    } else {
      alert(res.error || 'Failed to restore admin session');
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const initials = user?.name
    ? user.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
    : 'A';

  const roleLabel = user?.role || 'System Administrator';

  return (
    <>
      <aside
        style={{
          background: 'var(--sidebar-bg)', // #2B2B2B
          borderRight: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          flexShrink: 0,
          zIndex: 50,
          overflow: 'hidden'
        }}
        className={`transition-all duration-300 ease-in-out ${
          isOpen ? 'ml-0' : '-ml-[260px]'
        } w-[260px]`}
      >
        {/* Profile Header */}
        <div 
          className="p-4"
          style={{
          borderBottom: '1px solid var(--border)',
          display: 'flex', flexDirection: 'column', gap: '12px',
          alignItems: collapsed ? 'center' : 'flex-start',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '42px', height: '42px', borderRadius: '50%', flexShrink: 0,
              background: 'var(--primary)', color: 'white',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '16px', fontWeight: 600,
              fontFamily: 'var(--font-heading)',
              boxShadow: '0 4px 12px rgba(212, 160, 23, 0.3)',
            }}>
              {initials}
            </div>
            {!collapsed && (
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-inverse)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontFamily: 'var(--font-heading)' }}>
                  {user?.name || 'Administrator'}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                  {roleLabel}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', padding: '16px 12px' }}>
          {navGroups.map((group) => {
            return (
              <div key={group.label} style={{ marginBottom: '20px' }}>
                {!collapsed && (
                  <div 
                    style={{
                    fontSize: '10px',
                    fontWeight: 700, 
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase', 
                    color: 'var(--text-secondary)',
                    padding: '0 12px 8px 12px',
                    fontFamily: 'var(--font-sans)'
                  }}>
                    {group.label}
                  </div>
                )}
                {collapsed && <div style={{ height: '12px' }} />}
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path || (item.path !== '/dashboard' && location.pathname.startsWith(item.path + '/'));

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={() => toggleMobileSidebar && toggleMobileSidebar(false)}
                      className={`nav-item ${isActive ? 'active' : ''}`}
                      style={{
                        background: isActive ? 'var(--primary)' : 'transparent',
                        color: isActive ? 'var(--text-primary)' : 'var(--text-inverse)',
                      }}
                    >
                      <div className="w-[20px] flex items-center justify-center shrink-0">
                        <Icon className="w-full h-full" style={{ color: isActive ? 'var(--text-primary)' : 'var(--primary)' }} />
                      </div>
                      {!collapsed && (
                        <span style={{ flex: 1, fontWeight: isActive ? 600 : 500 }}>{item.name}</span>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div style={{
          padding: '16px 12px',
          borderTop: '1px solid var(--border)',
          flexShrink: 0,
        }}>
          {hasAdminSession && (
            <button
              onClick={handleRestoreAdmin}
              className="nav-item w-full"
              style={{
                background: 'rgba(212, 160, 23, 0.1)',
                border: 'none',
                color: 'var(--primary)',
                fontWeight: 600,
              }}
            >
              <div className="w-[20px] flex items-center justify-center shrink-0">
                <ShieldAlert className="w-full h-full" />
              </div>
              {!collapsed && <span>Return to Admin</span>}
            </button>
          )}
          <button
            onClick={handleLogout}
            className="nav-item w-full"
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-inverse)',
            }}
          >
            <div className="w-[20px] flex items-center justify-center shrink-0">
              <LogOut className="w-full h-full" style={{ color: 'var(--text-secondary)' }} />
            </div>
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
