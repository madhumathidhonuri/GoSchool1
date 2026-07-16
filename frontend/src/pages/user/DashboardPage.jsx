import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axios';
import { 
  Building, 
  Users, 
  UserCheck, 
  Bus, 
  Navigation, 
  Wifi, 
  WifiOff, 
  Calendar, 
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  Compass
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  LineChart, 
  Line,
  CartesianGrid
} from 'recharts';

const CHART_DATA_TRIPS = [
  { name: 'Mon', morning: 0, evening: 0 },
  { name: 'Tue', morning: 0, evening: 0 },
  { name: 'Wed', morning: 0, evening: 0 },
  { name: 'Thu', morning: 0, evening: 0 },
  { name: 'Fri', morning: 0, evening: 0 }
];

const CHART_DATA_BUS_STATUS = [
  { name: 'Online (Running)', value: 18, color: '#2E7D32' },
  { name: 'Online (Stopped)', value: 6, color: '#F9A825' },
  { name: 'Offline', value: 4, color: '#C62828' },
  { name: 'Maintenance', value: 2, color: '#1976D2' }
];

const MOCK_ALERTS = [];

const StatCard = ({ label, value, icon: Icon, color }) => (
  <div 
    className="premium-card bg-white p-6"
    style={{
      flex: '1 1 200px',
      border: '2px solid var(--border)',
      boxShadow: '0 4px 15px rgba(0,0,0,0.02)'
    }}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div>
        <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}>{value}</div>
        <div style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 600, marginTop: '4px' }}>{label}</div>
      </div>
      <div style={{
        width: '44px', height: '44px', borderRadius: '10px',
        background: 'rgba(212, 160, 23, 0.1)', border: '1px solid var(--primary)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)'
      }}>
        <Icon size={20} />
      </div>
    </div>
  </div>
);

const DashboardPage = () => {
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    axiosInstance.get('/api/schools/summary')
      .then(res => {
        if (res.data && res.data.success) {
          setSummary(res.data.data);
        }
      })
      .catch(err => console.error("Error fetching dashboard summary", err));
  }, []);

  // Use dynamic values if available, otherwise default to 0
  const stats = {
    schools: summary?.schools !== undefined ? summary.schools : 0,
    students: summary?.students !== undefined ? summary.students : 0,
    parents: summary?.parents !== undefined ? summary.parents : 0,
    drivers: summary?.drivers !== undefined ? summary.drivers : 0,
    buses: summary?.buses !== undefined ? summary.buses : 0,
    routes: summary?.routes !== undefined ? summary.routes : 0,
    onlineBuses: summary?.onlineBuses !== undefined ? summary.onlineBuses : 0,
    offlineBuses: summary?.offlineBuses !== undefined ? summary.offlineBuses : 0,
    trips: summary?.trips !== undefined ? summary.trips : 0,
    alerts: summary?.todayAlerts !== undefined ? summary.todayAlerts : 0
  };

  const pieData = [
    { name: 'Online Buses', value: stats.onlineBuses, color: '#2E7D32' },
    { name: 'Offline Buses', value: stats.offlineBuses, color: '#C62828' }
  ];

  return (
    <div className="animate-slide-up space-y-8">
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '26px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)', margin: 0 }}>
          Enterprise Fleet Dashboard
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>
          Overview of schools, active buses, students, and critical safety alerts.
        </p>
      </div>

      {/* Summary Cards Grid */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
        <StatCard label="Total Schools" value={stats.schools} icon={Building} />
        <StatCard label="Total Students" value={stats.students.toLocaleString()} icon={Users} />
        <StatCard label="Total Parents" value={stats.parents.toLocaleString()} icon={Users} />
        <StatCard label="Total Drivers" value={stats.drivers} icon={UserCheck} />
        <StatCard label="Total Buses" value={stats.buses} icon={Bus} />
        <StatCard label="Active Routes" value={stats.routes} icon={Navigation} />
        <StatCard label="Online Buses" value={stats.onlineBuses} icon={Wifi} />
        <StatCard label="Offline Buses" value={stats.offlineBuses} icon={WifiOff} />
        <StatCard label="Today's Trips" value={stats.trips} icon={Calendar} />
        <StatCard label="Today's Alerts" value={stats.alerts} icon={AlertTriangle} />
      </div>

      {/* Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Weekly Trips Line Chart */}
        <div className="premium-card bg-white p-6 lg:col-span-2" style={{ border: '2px solid var(--border)' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '20px', fontFamily: 'var(--font-heading)' }}>
            Weekly Trip Performance Overview
          </h2>
          <div style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={CHART_DATA_TRIPS}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                <XAxis dataKey="name" stroke="var(--text-secondary)" />
                <YAxis stroke="var(--text-secondary)" />
                <Tooltip />
                <Line type="monotone" dataKey="morning" stroke="var(--primary)" strokeWidth={3} name="Morning Shifts" />
                <Line type="monotone" dataKey="evening" stroke="var(--accent)" strokeWidth={3} name="Evening Shifts" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bus Fleet Status Pie Chart */}
        <div className="premium-card bg-white p-6" style={{ border: '2px solid var(--border)' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '20px', fontFamily: 'var(--font-heading)' }}>
            Bus Fleet Status
          </h2>
          <div style={{ height: '220px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '16px' }}>
            {pieData.map(entry => (
              <div key={entry.name} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: entry.color }} />
                <span style={{ color: 'var(--text-secondary)' }}>{entry.name}: <strong>{entry.value}</strong></span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Alerts & Bottom section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Recent Alerts Feed */}
        <div className="premium-card bg-white p-6 lg:col-span-2" style={{ border: '2px solid var(--border)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)', margin: 0 }}>
              Recent Safety Alerts & SOS
            </h2>
            <button className="btn-ghost" style={{ padding: '6px 12px', fontSize: '12px' }}>
              View All Alerts
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {MOCK_ALERTS.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '30px 0', fontSize: '13px', background: 'var(--bg-base)', borderRadius: '12px', border: '1px dashed var(--border)' }}>
                No recent safety alerts or SOS events.
              </div>
            ) : (
              MOCK_ALERTS.map(alert => {
                const isDanger = alert.level === 'Danger';
                return (
                  <div 
                    key={alert.id}
                    style={{
                      padding: '14px 16px',
                      borderRadius: '12px',
                      border: '1px solid var(--border-light)',
                      background: isDanger ? 'rgba(198, 40, 40, 0.03)' : 'var(--bg-base)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{
                        width: '8px', height: '8px', borderRadius: '50%',
                        background: isDanger ? 'var(--danger)' : 'var(--warning)'
                      }} />
                      <div>
                        <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{alert.type} (Bus {alert.bus})</span>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>{alert.detail}</div>
                      </div>
                    </div>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>{alert.time}</span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Route Performance Widget */}
        <div className="premium-card bg-white p-6" style={{ border: '2px solid var(--border)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '16px', fontFamily: 'var(--font-heading)' }}>
              Route Adherence
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '20px' }}>
              Tracking compliance, delays, and student attendance on active routes.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {!summary?.routeAdherence || summary.routeAdherence.length === 0 ? (
                <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '30px 0', fontSize: '13px', background: 'var(--bg-base)', borderRadius: '12px', border: '1px dashed var(--border)' }}>
                  No active route data available.
                </div>
              ) : (
                summary.routeAdherence.map((route, idx) => (
                  <div key={idx}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                      <span style={{ fontWeight: 600 }}>{route.routeName}</span>
                      <span style={{ color: `var(--${route.status})`, fontWeight: 700 }}>{route.adherence}% Adherence</span>
                    </div>
                    <div style={{ height: '6px', background: 'var(--border-light)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ width: `${route.adherence}%`, height: '100%', background: `var(--${route.status})` }} />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <button className="btn-primary w-full" style={{ marginTop: '24px' }}>
            Optimize Routes <ArrowRight size={16} />
          </button>
        </div>

      </div>
    </div>
  );
};

export default DashboardPage;
