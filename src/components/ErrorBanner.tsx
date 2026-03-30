import './ErrorBanner.css';

interface ErrorBannerProps {
  message: string;
}

export function ErrorBanner({ message }: ErrorBannerProps) {
  return (
    <div className="error-banner" role="alert">
      <span className="error-banner-icon" aria-hidden="true">⚠</span>
      <p className="error-banner-message">{message}</p>
    </div>
  );
}
