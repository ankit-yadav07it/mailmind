import { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Mail, Sun, Moon, Settings, Search, LogOut } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../context/ThemeContext';

export default function GlassShell({ navItems = [], showSettings = false, showSearch = false, children }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const initials = (user?.name || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="glass-viewport">
      {/* Subtle Silk Wave Overlay */}
      <svg
        className="glass-waves"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="silk1" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.02" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <path
          d="M-100,720 C260,520 520,260 920,380 C1220,470 1380,220 1560,120"
          fill="none"
          stroke="url(#silk1)"
          strokeWidth="90"
        />
        <path
          d="M-60,340 C280,180 620,620 1020,520 C1280,450 1420,680 1560,620"
          fill="none"
          stroke="url(#silk1)"
          strokeWidth="70"
        />
      </svg>

      {/* Floating Frosted Glass Shell */}
      <div className="glass-shell">
        <header className="glass-topbar">
          <div className="glass-topbar-left">
            <div
              className="glass-brand"
              onClick={() => navigate(user?.role === 'client' ? '/client/dashboard' : '/assistant/dashboard')}
            >
              <div className="glass-brand-icon">
                <Mail size={16} />
              </div>
              <span>MailMind</span>
            </div>

            {navItems.length > 0 && (
              <nav className="glass-nav-pills">
                {navItems.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) => `glass-nav-pill ${isActive ? 'active' : ''}`}
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>
            )}
          </div>

          <div className="glass-topbar-right">
            {showSearch && (
              <button
                type="button"
                className="glass-icon-btn"
                title="Search Inbox"
                onClick={() => navigate('/assistant/inbox')}
              >
                <Search size={16} />
              </button>
            )}

            <button
              type="button"
              className="glass-icon-btn"
              title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              onClick={toggleTheme}
            >
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>

            {showSettings && (
              <button
                type="button"
                className="glass-icon-btn"
                title="Settings"
                onClick={() => navigate('/assistant/settings')}
              >
                <Settings size={16} />
              </button>
            )}

            <div style={{ position: 'relative' }} ref={menuRef}>
              <button
                type="button"
                className="glass-user-pill"
                onClick={() => setMenuOpen((prev) => !prev)}
              >
                <span className="glass-avatar-dot">{initials}</span>
                <span>{user?.name?.split(' ')[0] || 'User'}</span>
              </button>

              {menuOpen && (
                <div
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: '44px',
                    minWidth: '190px',
                    background: 'var(--surface)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid var(--border)',
                    borderRadius: '14px',
                    padding: '8px',
                    boxShadow: '0 16px 40px rgba(0, 0, 0, 0.22)',
                    zIndex: 50,
                  }}
                >
                  <div style={{ padding: '6px 10px 8px', borderBottom: '1px solid var(--border)', marginBottom: '6px' }}>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-h)' }}>
                      {user?.name || 'User'}
                    </div>
                    <div style={{ fontSize: '11.5px', color: 'var(--text-m)', textTransform: 'capitalize' }}>
                      {user?.role || 'Member'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      logout();
                    }}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '8px 10px',
                      border: 'none',
                      borderRadius: '8px',
                      background: 'transparent',
                      color: 'var(--danger)',
                      fontSize: '13px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <LogOut size={15} />
                    <span>Log out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>{children}</main>
      </div>
    </div>
  );
}
