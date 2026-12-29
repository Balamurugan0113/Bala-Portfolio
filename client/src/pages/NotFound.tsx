import { Link } from 'wouter';

export default function NotFound() {
  return (
    <main className="fallback-page">
      <div className="fallback-card">
        <div className="fallback-code">404</div>
        <h1>Page not found</h1>
        <p>The page you are looking for does not exist or has been moved.</p>
        <Link href="/" className="btn main">
          Back to home
        </Link>
      </div>
    </main>
  );
}
