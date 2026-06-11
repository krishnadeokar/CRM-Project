import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authService } from '../../services/authService';
import { Mail, ArrowLeft, AlertCircle, CheckCircle, Shield } from 'lucide-react';
import { emailPlaceholder, forgotPasswordText, appName, appTagline } from '../../constants';

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!email.trim()) {
            setError('Please enter your email address.');
            return;
        }

        setLoading(true);
        try {
            const result = await authService.forgotPassword(email.trim());
            setSuccess(result.message);
            setEmail('');
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-layout">
            <div className="auth-card">
                <div className="auth-brand">
                    <div className="auth-brand-icon">
                        <Shield size={22} />
                    </div>
                    <h1>{appName}</h1>
                    <p>{appTagline}</p>
                </div>

                <form className="auth-form" onSubmit={handleSubmit} noValidate>
                    <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-secondary)', marginBottom: 'var(--sp-2)' }}>
                        {forgotPasswordText}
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

                    <div className="form-group">
                        <label className="form-label" htmlFor="forgot-email">Email</label>
                        <div className="form-input-wrapper">
                            <span className="form-input-icon"><Mail size={16} /></span>
                            <input
                                id="forgot-email"
                                className="form-input"
                                type="email"
                                placeholder={emailPlaceholder}
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                autoComplete="email"
                                autoFocus
                            />
                        </div>
                    </div>

                    <button type="submit" className="btn-primary" disabled={loading}>
                        {loading && <span className="spinner" />}
                        {loading ? 'Sending…' : 'Send Reset Link'}
                    </button>

                    <Link to="/login" className="auth-link" style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-2)', justifyContent: 'center' }}>
                        <ArrowLeft size={14} />
                        Back to Login
                    </Link>
                </form>
            </div>
        </div>
    );
}
