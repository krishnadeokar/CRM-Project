import { RefreshCw } from 'lucide-react';
import './ErrorState.css';

export default function ErrorState({ heading, description, image, onRetry }) {
    return (
        <div className="error-state">
            {image && (
                <img src={image} alt="Error illustration" className="error-state-image" />
            )}

            {heading && <h3 className="error-state-heading">{heading}</h3>}

            {description && (
                <div className="auth-alert error">
                    {description}
                </div>
            )}

            {onRetry && (
                <button className="btn-retry" onClick={onRetry}>
                    <RefreshCw size={14} />
                    Try Again
                </button>
            )}
        </div>
    );
}
