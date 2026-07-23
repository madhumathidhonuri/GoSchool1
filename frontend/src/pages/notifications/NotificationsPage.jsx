import React, { useState, useEffect } from 'react';
import { Search, Bell, AlertTriangle, ShieldAlert, CheckCircle, Info } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import axiosInstance from '../../api/axios';

const MOCK_NOTIFICATIONS = [
  { id: 1, type: 'SOS', message: 'Emergency SOS activated on Bus B-12 near Patel Nagar!', time: '10:14 AM', level: 'Danger' },
  { id: 2, type: 'Overspeed', message: 'Bus B-08 exceeded speed limit (84 km/h) on NH-8.', time: '10:10 AM', level: 'Warning' },
  { id: 3, type: 'Delay', message: 'Bus B-01 is delayed by 15 minutes due to heavy traffic at Chowringhee.', time: '10:05 AM', level: 'Warning' },
  { id: 4, type: 'Boarded', message: 'Student Aarav Sharma boarded Bus B-08 at Sector 5 Crossing.', time: '07:22 AM', level: 'Success' },
  { id: 5, type: 'Reached', message: 'Bus B-08 reached pickup stop: Sector 5 Crossing.', time: '07:18 AM', level: 'Info' },
  { id: 6, type: 'Started', message: 'Bus B-08 started its morning trip.', time: '06:50 AM', level: 'Info' }
];

const NotificationsPage = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);

  useEffect(() => {
    if (user?.role === 'parent') {
      axiosInstance.get('/api/students-parents/parent-children')
        .then(res => {
          if (res.data.success && res.data.data.length > 0) {
            const child = res.data.data[0];
            setNotifications([
              { id: 101, type: 'Bus Status', message: `School bus (${child.vehicle_name || 'Assigned Bus'}) for ${child.name} is on standby/active route.`, time: 'Just Now', level: 'Info' },
              { id: 102, type: 'Route Schedule', message: `Assigned Pickup Stop: ${child.pickup_stop_name || 'Assigned Stop'} (${child.route_name || 'Standard Route'}).`, time: 'Today', level: 'Success' },
              { id: 103, type: 'Safety Info', message: `Driver ${child.driver_name || 'Assigned'} and Attendant ${child.attendant_name || 'Assigned'} assigned to student ${child.name}.`, time: 'Today', level: 'Info' }
            ]);
          }
        })
        .catch(() => {});
    }
  }, [user]);

  return (
    <div className="animate-slide-up">
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '26px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)', margin: 0 }}>
          Notifications & Alerts Feed
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>
          Live system alerts, boarding notifications, and emergency telemetry.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {notifications.map(notif => {
          const isDanger = notif.level === 'Danger';
          const isWarning = notif.level === 'Warning';
          const isSuccess = notif.level === 'Success';
          
          return (
            <div 
              key={notif.id}
              className="premium-card"
              style={{
                padding: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderLeft: `4px solid ${isDanger ? 'var(--danger)' : isWarning ? 'var(--warning)' : isSuccess ? 'var(--success)' : 'var(--info)'}`
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{
                  width: '40px', height: '40px', borderRadius: '50%',
                  background: isDanger ? 'rgba(198, 40, 40, 0.1)' : isWarning ? 'rgba(249, 168, 37, 0.1)' : isSuccess ? 'rgba(46, 125, 50, 0.1)' : 'rgba(25, 118, 210, 0.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: isDanger ? 'var(--danger)' : isWarning ? 'var(--warning)' : isSuccess ? 'var(--success)' : 'var(--info)'
                }}>
                  {isDanger ? <ShieldAlert size={20} /> : isWarning ? <AlertTriangle size={20} /> : isSuccess ? <CheckCircle size={20} /> : <Info size={20} />}
                </div>
                <div>
                  <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{notif.type} Alert</div>
                  <div style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '2px' }}>{notif.message}</div>
                </div>
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>{notif.time}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default NotificationsPage;
