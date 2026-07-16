import React from 'react';
import { BarChart, FileText, Calendar, TrendingUp, Users, Clock, Compass } from 'lucide-react';

const ReportsPage = () => {
  const reportsList = [
    { title: 'Student Attendance', desc: 'Summary of student boarding/dropping records and absentees.', icon: Users },
    { title: 'Trip Reports', desc: 'Detailed history of morning/evening trip start/end times and stops.', icon: Calendar },
    { title: 'Bus Utilization', desc: 'Analytics on bus running hours, fuel economy, and mileage.', icon: TrendingUp },
    { title: 'Driver Performance', desc: 'Tracks overspeeding events, harsh braking, and route adherence.', icon: BarChart },
    { title: 'Route Performance', desc: 'Analyzes route delays, stop bottlenecks, and schedule compliance.', icon: Compass },
    { title: 'Late Arrival Report', desc: 'Flag buses arriving late at stops or school destinations.', icon: Clock },
    { title: 'Student Boarding Report', desc: 'RFID check-in/check-out logs for individual student history.', icon: FileText }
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
                <button className="btn-ghost" style={{ padding: '6px 12px', fontSize: '12px', flex: 1 }}>Export CSV</button>
                <button className="btn-primary" style={{ padding: '6px 12px', fontSize: '12px', flex: 1 }}>Download PDF</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ReportsPage;
