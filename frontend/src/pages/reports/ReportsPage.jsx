import React from 'react';
import { Calendar, Users, Map, AlertTriangle, StopCircle, ArrowRight, Clock, UserX, ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ReportsPage = () => {
  const navigate = useNavigate();
  const reportsList = [
    { title: 'Student Attendance', desc: 'See exactly when and where students got on or off the bus.', icon: Users, path: '/reports/student-attendance' },
    { title: 'Late Buses', desc: 'Identify buses that arrived at the school after the morning bell.', icon: Clock, path: '/reports/late-arrivals' },
    { title: 'Absent Students', desc: 'List of students scheduled to ride but who never boarded.', icon: UserX, path: '/reports/no-shows' },
    { title: 'Emergency Alerts', desc: 'Audit log of panic button presses and critical safety incidents.', icon: ShieldAlert, path: '/reports/sos-alerts' },
    { title: 'Daily Trips', desc: 'Check what time buses started and finished their routes.', icon: Calendar, path: '/reports/trip' },
    { title: 'Route History', desc: 'View the exact path a bus took on a map.', icon: Map, path: '/reports/route-history' },
    { title: 'Speeding Alerts', desc: 'Monitor incidents where a driver exceeded the speed limit.', icon: AlertTriangle, path: '/reports/overspeeding' },
    { title: 'Bus Stops & Delays', desc: 'Check how long buses waited at each stop and find traffic delays.', icon: StopCircle, path: '/reports/stoppages' }
  ];

  return (
    <div className="animate-slide-up">
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '26px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)', margin: 0 }}>
          Reports & Analytics Engine
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>
          Generate PDF/CSV reports and monitor performance statistics across schools.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reportsList.map((rep, idx) => {
          const Icon = rep.icon;
          return (
            <div key={idx} className="premium-card bg-white p-6" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '180px' }}>
              <div>
                <div style={{
                  width: '40px', height: '40px', borderRadius: '10px',
                  background: 'rgba(212, 160, 23, 0.1)', border: '1px solid var(--primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)',
                  marginBottom: '16px'
                }}>
                  <Icon size={20} />
                </div>
                <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', margin: 0, fontFamily: 'var(--font-heading)' }}>
                  {rep.title}
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '8px', lineHeight: 1.4 }}>
                  {rep.desc}
                </p>
              </div>
              <div style={{ marginTop: '16px', display: 'flex', gap: '12px' }}>
                {rep.path ? (
                  <button onClick={() => navigate(rep.path)} className="btn-primary" style={{ padding: '8px 12px', fontSize: '13px', flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px' }}>
                    View Report <ArrowRight size={16} />
                  </button>
                ) : (
                  <>
                    <button className="btn-ghost" style={{ padding: '6px 12px', fontSize: '12px', flex: 1 }}>Export CSV</button>
                    <button className="btn-primary" style={{ padding: '6px 12px', fontSize: '12px', flex: 1 }}>Download PDF</button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ReportsPage;
