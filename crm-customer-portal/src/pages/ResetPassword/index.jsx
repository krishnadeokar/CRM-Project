import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { authService } from '../../services/authService';
import { Lock, Eye, EyeOff, ArrowLeft, AlertCircle, CheckCircle, Shield } from 'lucide-react';
import { appName, appTagline } from '../../constants';

export default function ResetPasswordPage() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!token) {
            setError('Invalid reset link. No token found.');
            return;
        }
        if (!password || password.length < 6) {
            setError('Password must be at least 6 characters.');
            return;
        }
        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        setLoading(true);
        try {
            const result = await authService.resetPassword(token, password);
            setSuccess(result.message);
            setPassword('');
            setConfirmPassword('');
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (!token) {
        return (
            <div className="auth-layout">
                <div className="auth-card">
                    <div className="auth-brand">
                        <div className="auth-brand-icon"><Shield size={22} /></div>
                        <h1>{appName}</h1>
                    </div>
                    <div className="auth-alert error">
                        <AlertCircle size={16} />
                        Invalid or missing reset link.
                    </div>
                    <Link to="/forgot-password" className="auth-link" style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-2)', justifyContent: 'center', marginTop: 'var(--sp-4)' }}>
                        <ArrowLeft size={14} />
                        Request a new link
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="auth-layout">
            <div className="auth-card">
                <div className="auth-brand">
                    <div className="auth-brand-icon"><Shield size={22} /></div>
                    <h1>{appName}</h1>
                    <p>{appTagline}</p>
                </div>

                <form className="auth-form" onSubmit={handleSubmit} noValidate>
                    <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)', marginBottom: 'var(--sp-2)' }}>
                        Enter your new password below.
                    </p>

                    {error && (
                        <div className="auth-alert error">
                            <AlertCircle size={16} />
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="auth-alert success">
                            <CheckCircle size={16} />
                            {success}
                        </div>
                    )}

                    {!success && (
                        <>
                            <div className="form-group">
                                <label className="form-label" htmlFor="reset-password">New Password</label>
                                <div className="form-input-wrapper">
                                    <span className="form-input-icon"><Lock size={16} /></span>
                                    <input
                                        id="reset-password"
                                        className="form-input"
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="Enter new password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        autoComplete="new-password"
                                        autoFocus
                                    />
                                    <button
                                        type="button"
                                        className="password-toggle"
                                        onClick={() => setShowPassword(!showPassword)}
                                        tabIndex={-1}
                                    >
                                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label" htmlFor="reset-confirm">Confirm Password</label>
                                <div className="form-input-wrapper">
                                    <span className="form-input-icon"><Lock size={16} /></span>
                                    <input
                                        id="reset-confirm"
                                        className="form-input"
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="Confirm new password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        autoComplete="new-password"
                                    />
                                </div>
                            </div>

                            <button type="submit" className="btn-primary" disabled={loading}>
                                {loading && <span className="spinner" />}
                                {loading ? 'Resetting…' : 'Reset Password'}
                            </button>
                        </>
                    )}

                    <Link to="/login" className="auth-link" style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-2)', justifyContent: 'center' }}>
                        <ArrowLeft size={14} />
                        Back to Login
                    </Link>
                </form>
            </div>
        </div>
    );
}
