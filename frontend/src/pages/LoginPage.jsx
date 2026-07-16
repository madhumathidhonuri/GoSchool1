import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowRight, Loader2, AlertCircle, Lock, User, EyeOff, Eye, ShieldCheck, Bus, Award, MapPin, Bell } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const LoginPage = () => {
  const { login, isAuthenticated, user, error: authError } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'customer') {
        navigate('/tracking', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!identifier || !password) { setError('Please fill in both fields.'); return; }
    setLoading(true); setError(null);
    const result = await login(identifier, password);
    setLoading(false);
    if (!result.success) {
      setError(result.error || 'Authentication failed. Check your credentials.');
    }
  };

  return (
    <div 
      className="login-page min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{
        backgroundColor: '#FCFAEE', // A warm, pale cream color to match the sky
        fontFamily: 'var(--font-sans)',
      }}
    >
      {/* Full Background Image */}
      <div 
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'url(/images/login.png)',
          backgroundPosition: 'center',
          backgroundSize: 'cover',
          backgroundRepeat: 'no-repeat',
          zIndex: 0,
        }}
      >
      </div>

      {/* Main Content Grid */}
      <div className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-2 gap-8 z-10 relative p-6 lg:p-12 min-h-screen items-center">
        
        {/* Left Side: Elegant Branding & Text (No glassmorphism, just clean text on the sky) */}
        <div className="hidden lg:flex flex-col space-y-6 pr-12 pt-0 self-start lg:mt-16">
          
          {/* Logo Header */}
          <div className="flex items-center gap-4 mb-2 ml-12 lg:ml-20">
            <div style={{
              width: '48px', height: '48px',
              borderRadius: '12px',
              border: '1.5px solid #EAB308',
              background: 'transparent',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Bus size={24} style={{ color: '#EAB308' }} />
            </div>
            <div>
              <h1 style={{ fontSize: '24px', color: '#0F172A', fontFamily: 'var(--font-heading)', fontWeight: 800, lineHeight: 1.1 }}>
                School Bus
              </h1>
              <p style={{ fontSize: '11px', color: '#EAB308', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                Management Platform
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            {/* Headline */}
            <h2 style={{ fontSize: '46px', color: '#0F172A', fontWeight: 800, lineHeight: '1.15', fontFamily: 'var(--font-heading)', margin: 0, letterSpacing: '-0.02em' }}>
              The Gold Standard in <br />
              <span style={{ color: '#EAB308' }}>School Transportation</span>
            </h2>

            {/* Features Row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '24px', paddingTop: '16px' }}>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', border: '1.5px solid #EAB308', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#EAB308' }}>
                  <MapPin size={18} strokeWidth={2} />
                </div>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A' }}>100%</div>
                  <div style={{ fontSize: '11px', color: '#475569', fontWeight: 500 }}>Real-Time Tracking</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', border: '1.5px solid #EAB308', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#EAB308' }}>
                  <Bell size={18} strokeWidth={2} />
                </div>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A' }}>Instant</div>
                  <div style={{ fontSize: '11px', color: '#475569', fontWeight: 500 }}>Parent Alerts</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', border: '1.5px solid #EAB308', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#EAB308' }}>
                  <ShieldCheck size={18} strokeWidth={2} />
                </div>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A' }}>Enterprise</div>
                  <div style={{ fontSize: '11px', color: '#475569', fontWeight: 500 }}>Grade Security</div>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Right Side: The Premium Login Card */}
        <div className="w-full max-w-[420px] mx-auto relative justify-self-center lg:ml-auto">
          <div 
            style={{
              background: 'rgba(255, 255, 255, 0.65)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              borderRadius: '24px',
              padding: '40px 32px',
              border: '1px solid rgba(255, 255, 255, 0.5)',
              boxShadow: '0 25px 50px rgba(0, 0, 0, 0.05)',
              position: 'relative',
              zIndex: 10
            }}
          >
            <div className="flex flex-col items-center mb-8 text-center">
              <h2 style={{ fontSize: '26px', fontWeight: 800, color: '#0F172A', fontFamily: 'var(--font-heading)', marginBottom: '8px' }}>
                Portal Sign In
              </h2>
              <p style={{ fontSize: '13px', color: '#94A3B8' }}>
                Access the enterprise SaaS management platform
              </p>
            </div>

            {(error || authError) && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: '8px', padding: '12px', marginBottom: '24px',
                background: '#FEF2F2', border: '1px solid #FECACA',
                borderRadius: '10px', color: '#DC2626', fontSize: '13px'
              }}>
                <AlertCircle size={16} />
                <span>{error || authError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#0F172A', marginBottom: '6px' }}>
                  Username / Email Address
                </label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }}>
                    <User size={18} />
                  </span>
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="admin@fueltracks.in"
                    style={{ 
                      width: '100%', paddingLeft: '44px', paddingRight: '16px', height: '48px', 
                      borderRadius: '10px', background: '#F1F5F9', border: '1px solid #E2E8F0', 
                      fontSize: '13px', color: '#0F172A', outline: 'none', transition: 'all 0.2s'
                    }}
                    onFocus={(e) => { e.target.style.background = '#fff'; e.target.style.borderColor = '#EAB308'; e.target.style.boxShadow = '0 0 0 3px rgba(234,179,8,0.1)'; }}
                    onBlur={(e) => { e.target.style.background = '#F1F5F9'; e.target.style.borderColor = '#E2E8F0'; e.target.style.boxShadow = 'none'; }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#0F172A', marginBottom: '6px' }}>
                  Password
                </label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }}>
                    <Lock size={18} />
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    style={{ 
                      width: '100%', paddingLeft: '44px', paddingRight: '44px', height: '48px', 
                      borderRadius: '10px', background: '#F1F5F9', border: '1px solid #E2E8F0', 
                      fontSize: '13px', color: '#0F172A', outline: 'none', transition: 'all 0.2s'
                    }}
                    onFocus={(e) => { e.target.style.background = '#fff'; e.target.style.borderColor = '#EAB308'; e.target.style.boxShadow = '0 0 0 3px rgba(234,179,8,0.1)'; }}
                    onBlur={(e) => { e.target.style.background = '#F1F5F9'; e.target.style.borderColor = '#E2E8F0'; e.target.style.boxShadow = 'none'; }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: '#94A3B8', cursor: 'pointer' }}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '2px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '12px', color: '#64748B', fontWeight: 500 }}>
                  <input type="checkbox" style={{ accentColor: '#EAB308', width: '14px', height: '14px', borderRadius: '4px', cursor: 'pointer', border: '1px solid #CBD5E1' }} />
                  Remember Me
                </label>
                <Link to="/forgot-password" style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A', textDecoration: 'none' }}>
                  Forgot Password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{ 
                  background: '#E89200', 
                  color: '#fff', 
                  width: '100%', 
                  padding: '12px', 
                  borderRadius: '6px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  gap: '6px', 
                  fontWeight: 700, 
                  fontSize: '13px',
                  letterSpacing: '0.02em',
                  border: 'none', 
                  cursor: 'pointer', 
                  marginTop: '16px',
                  transition: 'opacity 0.2s'
                }}
                onMouseDown={e => e.currentTarget.style.opacity = '0.8'}
                onMouseUp={e => e.currentTarget.style.opacity = '1'}
                onMouseLeave={e => e.currentTarget.style.opacity = '1'}
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : <><ArrowRight size={16} strokeWidth={2.5} /> SIGN IN TO PLATFORM</>}
              </button>
            </form>

            {/* Secure Access Banner */}
            <div style={{
              marginTop: '24px', padding: '14px', background: '#FFFDF5', border: '1px solid rgba(245, 158, 11, 0.2)',
              borderRadius: '10px', display: 'flex', gap: '12px', alignItems: 'flex-start'
            }}>
              <div style={{ color: '#F59E0B', flexShrink: 0, marginTop: '2px' }}>
                <ShieldCheck size={18} />
              </div>
              <p style={{ fontSize: '11px', color: '#64748B', margin: 0, lineHeight: 1.5, fontWeight: 500 }}>
                Authorized personnel access only. Active sessions are audited for compliance.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default LoginPage;
