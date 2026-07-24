import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axiosInstance from '../../api/axios';
import {
  Bus, Users, MapPin, GraduationCap, Wifi, WifiOff,
  AlertTriangle, CheckCircle, Clock, TrendingUp, Route, UserCheck,
  ChevronRight, Zap, Plus, CircleCheck, Circle, ArrowRight, BadgeAlert,
  MessageSquare, Bell
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const StatCard = ({ label, value, icon: Icon, color, sub }) => (
  <div
    className="premium-card"
    style={{
      flex: '1 1 180px',
      padding: '20px 24px',
      border: '2px solid var(--border)',
      boxShadow: '0 4px 15px rgba(0,0,0,0.03)',
      display: 'flex', alignItems: 'center', gap: '16px'
    }}
  >
    <div style={{
      width: '48px', height: '48px', borderRadius: '12px',
      background: 'rgba(212, 160, 23, 0.1)', border: '1px solid var(--primary)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: 'var(--primary)', flexShrink: 0
    }}>
      <Icon size={22} />
    </div>
    <div>
      <div style={{ fontSize: '26px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)', lineHeight: 1.1 }}>
        {value ?? '—'}
      </div>
      <div style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 600, marginTop: '2px' }}>{label}</div>
      {sub && <div style={{ fontSize: '11px', color: 'var(--primary)', marginTop: '2px' }}>{sub}</div>}
    </div>
  </div>
);

const SchoolDashboardPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    buses: 0, busesOnline: 0, drivers: 0, attendants: 0,
    routes: 0, stops: 0, students: 0, parents: 0
  });
  const [loading, setLoading] = useState(true);
  const [showChecklist, setShowChecklist] = useState(true);
  const [alerts] = useState([
    { id: 1, type: 'Overspeed', bus: 'Bus-01', detail: 'Exceeded 60 km/h speed limit', time: '2 min ago', level: 'warning' },
    { id: 2, type: 'GPS Signal Lost', bus: 'Bus-03', detail: 'No signal for 5 minutes', time: '7 min ago', level: 'danger' },
    { id: 3, type: 'Student Boarded', bus: 'Bus-02', detail: 'All students boarded at Stop #4', time: '12 min ago', level: 'success' },
  ]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [busesRes, driversRes, studentsRes, routesRes, stopsRes, attendantsRes, parentsRes, complaintsRes] = await Promise.allSettled([
          axiosInstance.get('/api/vehicles'),
          axiosInstance.get('/api/drivers-attendants/drivers'),
          axiosInstance.get('/api/students-parents/students'),
          axiosInstance.get('/api/routes-stops/routes'),
          axiosInstance.get('/api/routes-stops/stops'),
          axiosInstance.get('/api/drivers-attendants/attendants'),
          axiosInstance.get('/api/students-parents/parents'),
          axiosInstance.get('/api/students-parents/admin/parent-complaints'),
        ]);

        const buses = busesRes.status === 'fulfilled' && busesRes.value.data?.data || [];
        const drivers = driversRes.status === 'fulfilled' && driversRes.value.data?.data || [];
        const students = studentsRes.status === 'fulfilled' && studentsRes.value.data?.data || [];
        const routes = routesRes.status === 'fulfilled' && routesRes.value.data?.data || [];
        const stops = stopsRes.status === 'fulfilled' && stopsRes.value.data?.data || [];
        const attendants = attendantsRes.status === 'fulfilled' && attendantsRes.value.data?.data || [];
        const parents = parentsRes.status === 'fulfilled' && parentsRes.value.data?.data || [];
        const complaints = complaintsRes.status === 'fulfilled' && complaintsRes.value.data?.data || [];

        setStats({
          buses: buses.length,
          busesOnline: buses.filter(b => b.is_online).length,
          drivers: drivers.length,
          attendants: attendants.length,
          routes: routes.length,
          stops: stops.length,
          students: students.length,
          parents: parents.length,
          pendingComplaints: complaints.filter(c => (c.status || '').toLowerCase() === 'pending').length,
          totalComplaints: complaints.length,
          // Insights for smart widgets
          studentsWithoutBus: students.filter(s => s.transport_required && !s.assigned_vehicle_id).length,
          studentsWithoutStop: students.filter(s => s.transport_required && !s.pickup_stop_id).length,
          stopsWithoutStudents: stops.filter(s => parseInt(s.students_count || 0) === 0).length,
        });
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const now = new Date();
  const greeting = now.getHours() < 12 ? 'Good Morning' : now.getHours() < 17 ? 'Good Afternoon' : 'Good Evening';

  const alertColor = { warning: '#F9A825', danger: '#C62828', success: '#2E7D32' };
  const alertBg = { warning: '#FFF8E1', danger: '#FFEBEE', success: '#E8F5E9' };

  // ── Getting Started checklist logic ──
  const setupSteps = [
    { id: 'buses', label: 'Add your school buses', desc: 'Register at least one bus with its plate number.', link: '/buses', count: stats.buses, icon: Bus, color: '#3b82f6' },
    { id: 'drivers', label: 'Add drivers', desc: 'Register the drivers who will operate your buses.', link: '/drivers/add', count: stats.drivers, icon: UserCheck, color: '#10b981' },
    { id: 'routes', label: 'Create bus routes', desc: 'Define the routes your buses will take.', link: '/routes/add', count: stats.routes, icon: Route, color: '#f59e0b' },
    { id: 'stops', label: 'Add bus stops', desc: 'Set up pickup and drop-off points on your routes.', link: '/stops/add', count: stats.stops, icon: MapPin, color: '#ef4444' },
    { id: 'students', label: 'Enrol students', desc: 'Add students and assign them to buses and stops.', link: '/students', count: stats.students, icon: GraduationCap, color: '#8b5cf6' },
  ];
  const completedSteps = setupSteps.filter(s => s.count > 0).length;
  const isSetupComplete = completedSteps === setupSteps.length;
  const progressPct = Math.round((completedSteps / setupSteps.length) * 100);

  return (
    <div className="animate-slide-up" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

      {/* Welcome Header */}
      <div style={{
        background: 'linear-gradient(135deg, #2B2B2B 0%, #3d3d3d 100%)',
        borderRadius: '16px',
        padding: '28px 32px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        color: '#fff'
      }}>
        <div>
          <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)', fontWeight: 500, marginBottom: '6px' }}>
            {greeting}, {user?.name?.split(' ')[0] || 'Administrator'}
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: 0, fontFamily: 'var(--font-heading)', color: '#F59E0B' }}>
            School Operations Dashboard
          </h1>
          <p style={{ margin: '6px 0 0', fontSize: '13px', color: 'rgba(255,255,255,0.55)' }}>
            {now.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div style={{
          background: 'rgba(212,160,23,0.15)', border: '1px solid rgba(212,160,23,0.4)',
          borderRadius: '12px', padding: '12px 20px', textAlign: 'center'
        }}>
          <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Fleet Status</div>
          <div style={{ fontSize: '22px', fontWeight: 700, color: 'var(--primary)' }}>
            {loading ? '...' : `${stats.busesOnline}/${stats.buses}`}
          </div>
          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)' }}>Buses Online</div>
        </div>
      </div>

      {/* ── Getting Started Checklist ── */}
      {!loading && !isSetupComplete && showChecklist && (
        <div className="premium-card" style={{ padding: '0', overflow: 'hidden', border: '2px solid #6366f1' }}>
          {/* Checklist header */}
          <div style={{
            background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
            padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Zap size={22} color="#fff" />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#fff' }}>Getting Started</h3>
                <p style={{ margin: '2px 0 0', fontSize: '12px', color: 'rgba(255,255,255,0.7)' }}>
                  Complete these steps to get your school transport running.
                </p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '20px', fontWeight: 700, color: '#fff' }}>{completedSteps}/{setupSteps.length}</div>
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.6)' }}>completed</div>
              </div>
              {/* Progress ring */}
              <div style={{ position: 'relative', width: '44px', height: '44px' }}>
                <svg width="44" height="44" viewBox="0 0 44 44">
                  <circle cx="22" cy="22" r="18" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="4" />
                  <circle cx="22" cy="22" r="18" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 18}`}
                    strokeDashoffset={`${2 * Math.PI * 18 * (1 - progressPct / 100)}`}
                    style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%', transition: 'stroke-dashoffset 0.5s ease' }}
                  />
                </svg>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 700, color: '#fff' }}>
                  {progressPct}%
                </div>
              </div>
            </div>
          </div>

          {/* Step list */}
          <div style={{ padding: '8px 0' }}>
            {setupSteps.map((step, idx) => {
              const done = step.count > 0;
              return (
                <Link
                  key={step.id}
                  to={step.link}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 24px',
                    textDecoration: 'none', color: 'inherit', transition: 'background 0.15s',
                    borderBottom: idx < setupSteps.length - 1 ? '1px solid var(--border-color, #f1f5f9)' : 'none',
                    opacity: done ? 0.6 : 1
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = '#F8FAFC'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  {/* Step icon */}
                  <div style={{
                    width: '36px', height: '36px', borderRadius: '10px',
                    background: done ? '#DCFCE7' : `${step.color}15`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                  }}>
                    {done ? <CheckCircle size={18} color="#16A34A" /> : <step.icon size={18} color={step.color} />}
                  </div>
                  {/* Text */}
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '14px', fontWeight: 600, color: done ? '#94A3B8' : '#111827', textDecoration: done ? 'line-through' : 'none' }}>
                      {step.label}
                    </div>
                    <div style={{ fontSize: '12px', color: '#94A3B8', marginTop: '1px' }}>
                      {done ? `✓ ${step.count} added` : step.desc}
                    </div>
                  </div>
                  {/* Arrow */}
                  {!done && <ChevronRight size={18} color="#94A3B8" />}
                </Link>
              );
            })}
          </div>

          {/* Dismiss */}
          <div style={{ padding: '12px 24px', borderTop: '1px solid #F1F5F9', textAlign: 'center' }}>
            <button onClick={() => setShowChecklist(false)} style={{ background: 'none', border: 'none', fontSize: '12px', color: '#94A3B8', cursor: 'pointer', fontWeight: 500 }}>
              Hide this checklist
            </button>
          </div>
        </div>
      )}

      {/* ── Smart Insights ── */}
      {!loading && isSetupComplete && (stats.studentsWithoutBus > 0 || stats.studentsWithoutStop > 0 || stats.stopsWithoutStudents > 0) && (
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          {stats.studentsWithoutBus > 0 && (
            <Link to="/students" style={{ flex: '1 1 250px', textDecoration: 'none' }}>
              <div className="premium-card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '12px', border: '1px solid #FBBF24', background: '#FFFBEB' }}>
                <BadgeAlert size={20} color="#D97706" />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: '#92400E' }}>{stats.studentsWithoutBus} students not assigned to any bus</div>
                  <div style={{ fontSize: '12px', color: '#B45309' }}>Click to assign →</div>
                </div>
              </div>
            </Link>
          )}
          {stats.studentsWithoutStop > 0 && (
            <Link to="/students" style={{ flex: '1 1 250px', textDecoration: 'none' }}>
              <div className="premium-card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '12px', border: '1px solid #FB923C', background: '#FFF7ED' }}>
                <MapPin size={20} color="#EA580C" />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: '#9A3412' }}>{stats.studentsWithoutStop} students without a pickup stop</div>
                  <div style={{ fontSize: '12px', color: '#C2410C' }}>Click to assign →</div>
                </div>
              </div>
            </Link>
          )}
          {stats.stopsWithoutStudents > 0 && (
            <Link to="/stops" style={{ flex: '1 1 250px', textDecoration: 'none' }}>
              <div className="premium-card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '12px', border: '1px solid #94A3B8', background: '#F8FAFC' }}>
                <MapPin size={20} color="#64748B" />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: '#334155' }}>{stats.stopsWithoutStudents} stops have no students</div>
                  <div style={{ fontSize: '12px', color: '#64748B' }}>Review your stops →</div>
                </div>
              </div>
            </Link>
          )}
        </div>
      )}

      {/* Stat Cards */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
        <StatCard label="Total Buses" value={loading ? '...' : stats.buses} icon={Bus} sub={`${stats.busesOnline} online`} />
        <StatCard label="Drivers" value={loading ? '...' : stats.drivers} icon={UserCheck} />
        <StatCard label="Routes" value={loading ? '...' : stats.routes} icon={Route} />
        <StatCard label="Bus Stops" value={loading ? '...' : stats.stops} icon={MapPin} />
        <StatCard label="Students" value={loading ? '...' : stats.students} icon={GraduationCap} />
        <StatCard label="Pending Complaints" value={loading ? '...' : stats.pendingComplaints} icon={MessageSquare} sub={`${stats.totalComplaints || 0} total`} />
      </div>

      {/* Bottom Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '20px' }}>

        {/* Recent Alerts */}
        <div className="premium-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Recent Safety Alerts
            </h3>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Today</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {alerts.map(alert => (
              <div key={alert.id} style={{
                display: 'flex', alignItems: 'flex-start', gap: '12px',
                padding: '12px', borderRadius: '10px',
                background: alertBg[alert.level],
                border: `1px solid ${alertColor[alert.level]}22`
              }}>
                <AlertTriangle size={16} style={{ color: alertColor[alert.level], marginTop: '2px', flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '13px', fontWeight: 600, color: alertColor[alert.level] }}>{alert.type}</span>
                    <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{alert.time}</span>
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                    {alert.bus} · {alert.detail}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="premium-card" style={{ padding: '20px' }}>
          <h3 style={{ margin: '0 0 16px', fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
            Quick Actions
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[
              { label: 'Parent Complaints & Feedback', path: '/complaints', icon: MessageSquare, color: '#f59e0b' },
              { label: 'Post Circular / Announcement', path: '/notifications', icon: Bell, color: '#8b5cf6' },
              { label: 'Quick Add Student', path: '/students', icon: Zap, color: '#10b981' },
              { label: 'Add New Driver', path: '/drivers/add', icon: UserCheck, color: '#1565C0' },
              { label: 'Assign Bus to Route', path: '/routes', icon: Route, color: '#2E7D32' },
              { label: 'View Live Tracking', path: '/tracking', icon: Wifi, color: '#D4A017' },
              { label: 'Manage Bus Stops', path: '/stops', icon: MapPin, color: '#AD1457' },
            ].map(action => (
              <Link
                key={action.label}
                to={action.path}
                style={{
                  display: 'flex', alignItems: 'center', gap: '12px',
                  padding: '10px 14px', borderRadius: '10px',
                  background: 'var(--bg-base)', border: '1px solid var(--border)',
                  textDecoration: 'none', color: 'var(--text-primary)',
                  fontSize: '13px', fontWeight: 500,
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--primary)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
              >
                <div style={{
                  width: '32px', height: '32px', borderRadius: '8px',
                  background: `${action.color}18`, display: 'flex',
                  alignItems: 'center', justifyContent: 'center', flexShrink: 0
                }}>
                  <action.icon size={16} style={{ color: action.color }} />
                </div>
                {action.label}
              </Link>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default SchoolDashboardPage;
