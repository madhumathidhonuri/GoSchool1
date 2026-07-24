import React, { useState, useEffect } from 'react';
import { formatLocalDate } from '../../utils/dateUtils';
import { Menu, Wifi, WifiOff, Bell, Clock as ClockIcon, Search, MessageSquare, User } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useSocket } from '../../hooks/useSocket';

const Topbar = ({ onMenuClick }) => {
  const { user } = useAuth();
  const { connected, socket } = useSocket();
  const [time, setTime] = useState(new Date());
  const [alerts, setAlerts] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [latestToast, setLatestToast] = useState(null);

  useEffect(() => {
    if (!socket) return;
    const handleNewAlert = (data) => {
      setAlerts((prev) => [data, ...prev].slice(0, 15));
      setLatestToast(data);
      setTimeout(() => setLatestToast(null), 5000);
    };
    socket.on('alert:new', handleNewAlert);
    return () => socket.off('alert:new', handleNewAlert);
  }, [socket]);

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const timeStr = time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const dateStr = formatLocalDate(time);

  return (
    <header style={{
      height: '70px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
      background: 'var(--sidebar-bg)', // #2B2B2B
      borderBottom: '1px solid var(--border)', // #3A3A3A
      flexShrink: 0,
      zIndex: 30,
    }}>
      {/* Left: Hamburger + Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <button
          onClick={onMenuClick}
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--primary)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '4px',
          }}
        >
          <Menu size={24} />
        </button>

        {/* Logo & Platform Name */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '38px', height: '38px',
            borderRadius: '10px',
            overflow: 'hidden',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '1px solid var(--primary)',
            background: 'rgba(212, 160, 23, 0.15)',
            boxShadow: '0 4px 10px rgba(212, 160, 23, 0.25)',
          }}>
            <span style={{ color: 'var(--primary)', fontWeight: 900, fontSize: '20px', fontFamily: 'var(--font-heading)' }}>
              {user?.role === 'parent' ? 'G' : 'S'}
            </span>
          </div>
          <div>
            <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-inverse)', letterSpacing: '-0.02em', fontFamily: 'var(--font-heading)' }}>
              {user?.role === 'parent' ? 'GoSchool Parent Portal' : 'School Bus Management Platform'}
            </div>
            <div style={{ fontSize: '10px', fontWeight: 700, color: 'var(--primary)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              {user?.role === 'parent' ? 'Child Transport Tracker' : 'Enterprise SaaS'}
            </div>
          </div>
        </div>
      </div>

      {/* Middle Bar: Search Bar for Admin, Live Tracking Status Pill for Parents */}
      {user?.role === 'parent' ? (
        <div className="hidden lg:flex" style={{ flex: 1, justifySelf: 'center', maxWidth: '420px', margin: '0 32px' }}>
          <div style={{
            width: '100%',
            padding: '8px 20px',
            background: 'rgba(245, 158, 11, 0.12)',
            border: '1px solid rgba(245, 158, 11, 0.3)',
            borderRadius: '99px',
            color: '#F59E0B',
            fontSize: '13px',
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            justify: 'center',
            gap: '8px',
            letterSpacing: '0.02em'
          }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10B981', display: 'inline-block', boxShadow: '0 0 8px #10B981' }} />
            📍 Live School Transport Tracking Active
          </div>
        </div>
      ) : (
        <div className="hidden lg:flex" style={{ flex: 1, justifySelf: 'center', maxWidth: '380px', margin: '0 32px' }}>
          <div style={{ position: 'relative', width: '100%' }}>
            <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }}>
              <Search size={18} />
            </span>
            <input
              type="text"
              placeholder="Search schools, buses, routes..."
              style={{
                width: '100%',
                padding: '10px 16px 10px 42px',
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid var(--border)',
                borderRadius: '99px',
                color: 'var(--text-inverse)',
                fontSize: '14px',
                outline: 'none',
                transition: 'all 0.3s ease'
              }}
              onFocus={e => { e.target.style.borderColor = 'var(--primary)'; e.target.style.background = 'rgba(255,255,255,0.1)'; }}
              onBlur={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.background = 'rgba(255,255,255,0.06)'; }}
            />
          </div>
        </div>
      )}

      {/* Right: Notifications, Messages, Time, Profile */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        
        {/* Connection status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{
            width: '8px', height: '8px', borderRadius: '50%',
            background: connected ? 'var(--success)' : 'var(--danger)',
            boxShadow: `0 0 8px ${connected ? 'var(--success)' : 'var(--danger)'}`
          }} />
          <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase' }}>
            {connected ? 'Live' : 'Offline'}
          </span>
        </div>

        {/* Live clock */}
        <div className="hidden md:flex" style={{ alignItems: 'center', gap: '8px' }}>
          <ClockIcon size={16} color="var(--primary)" />
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-inverse)', fontFamily: 'monospace' }}>
              {timeStr}
            </div>
            <div style={{ fontSize: '10px', color: 'var(--text-secondary)', fontWeight: 500 }}>
              {dateStr}
            </div>
          </div>
        </div>

        <div style={{ width: '1px', height: '24px', background: 'var(--border)' }} />

        {/* Messages Icon */}
        <button style={{ background: 'transparent', border: 'none', color: 'var(--text-inverse)', cursor: 'pointer', display: 'flex', position: 'relative' }}>
          <MessageSquare size={20} style={{ color: 'var(--primary)' }} />
        </button>

        {/* Notifications Icon */}
        <div style={{ position: 'relative', cursor: 'pointer', display: 'flex', alignItems: 'center' }} onClick={() => setShowDropdown(!showDropdown)}>
          <Bell size={20} style={{ color: 'var(--primary)' }} />
          {alerts.length > 0 && (
            <div style={{
              position: 'absolute', top: '-6px', right: '-6px',
              width: '16px', height: '16px', borderRadius: '50%',
              background: 'var(--accent)', color: 'var(--text-primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '9px', fontWeight: 'bold', border: '2px solid var(--sidebar-bg)',
            }}>
              {alerts.length}
            </div>
          )}
          
          {showDropdown && (
            <div style={{
              position: 'absolute', top: '35px', right: '0', width: '320px',
              background: 'var(--bg-card)', borderRadius: '12px',
              boxShadow: '0 10px 30px rgba(0,0,0,0.15)', zIndex: 100,
              border: '2px solid var(--border)', overflow: 'hidden'
            }} onClick={(e) => e.stopPropagation()}>
              <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-light)', fontWeight: 700, fontSize: '14px', background: 'var(--bg-surface)', color: 'var(--text-primary)', display: 'flex', justifyContent: 'space-between' }}>
                <span>Recent Alerts</span>
                {alerts.length > 0 && (
                  <span style={{ fontSize: '11px', color: 'var(--text-secondary)', cursor: 'pointer', fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); setAlerts([]); }}>Clear</span>
                )}
              </div>
              <div style={{ maxHeight: '350px', overflowY: 'auto' }}>
                {alerts.length === 0 ? (
                  <div style={{ padding: '32px 16px', textAlign: 'center', fontSize: '13px', color: 'var(--text-secondary)' }}>No new alerts in this session</div>
                ) : alerts.map((a, i) => (
                  <div key={i} style={{ padding: '12px 16px', borderBottom: i < alerts.length - 1 ? '1px solid var(--border-light)' : 'none', fontSize: '13px', display: 'flex', gap: '12px' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--danger)', flexShrink: 0, marginTop: '5px' }} />
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{a.vehicleName}</div>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '12px', lineHeight: 1.4 }}>{a.alertText}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile Avatar */}
        <div style={{
          width: '36px', height: '36px',
          borderRadius: '50%',
          border: '2px solid var(--primary)',
          background: 'rgba(255,255,255,0.1)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer'
        }}>
          <User size={18} style={{ color: 'var(--primary)' }} />
        </div>
      </div>

      {/* Toast popup */}
      {latestToast && (
        <div style={{
          position: 'fixed', top: '80px', right: '24px', zIndex: 1000,
          background: 'var(--bg-card)', borderRadius: '12px', borderLeft: '4px solid var(--primary)',
          boxShadow: '0 10px 30px rgba(0,0,0,0.15)', padding: '16px',
          display: 'flex', gap: '12px', width: '320px', animation: 'fadeInDown 0.3s ease'
        }}>
          <div>
            <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>ALERT RECEIVED</div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{latestToast.alertText}</div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Topbar;
