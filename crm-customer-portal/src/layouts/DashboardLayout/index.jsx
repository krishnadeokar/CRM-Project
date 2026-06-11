import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Shield, LogOut, ChevronDown } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { appName, userRoleLabel } from '../../constants';

export default function DashboardLayout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef(null);

    useEffect(() => {
        const handle = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
        };
        document.addEventListener('mousedown', handle);
        return () => document.removeEventListener('mousedown', handle);
    }, []);

    const initials = (name) => {
        if (!name) return '?';
        return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    };

    return (
        <div className="dashboard-layout">
            <nav className="navbar">
                <div className="navbar-inner">
                    <div className="navbar-brand" onClick={() => navigate('/dashboard')}>
                        <div className="navbar-brand-icon"><Shield size={16} /></div>
                        <h2>{appName}</h2>
                    </div>

                    <div className="navbar-actions">
                        <div style={{ position: 'relative' }} ref={menuRef}>
                            <button className="profile-trigger" onClick={() => setMenuOpen(!menuOpen)}>
                                <div className="profile-avatar">{initials(user?.name)}</div>
                                <span className="profile-name">{user?.name || 'User'}</span>
                                <ChevronDown size={14} style={{ color: 'var(--text-tertiary)' }} />
                            </button>

                            {menuOpen && (
                                <div className="profile-dropdown">
                                    <div className="dropdown-header">
                                        <div className="dropdown-name">{user?.name || 'User'}</div>
                                        <span className="dropdown-role">{userRoleLabel}</span>
                                    </div>
                                    <div className="dropdown-divider" />
                                    <button className="dropdown-item danger" onClick={() => { setMenuOpen(false); logout(); navigate('/login', { replace: true }); }}>
                                        <LogOut size={14} />
                                        Sign out
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </nav>

            <main className="dashboard-content">
                <Outlet />
            </main>
        </div>
    );
}
