import React from 'react';
import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <div className="container-boardwalk flex flex-col items-center justify-center py-32 text-center gap-6">
      <p className="text-6xl font-semibold text-gray-200">404</p>
      <h1 className="text-2xl font-semibold text-boardwalk-primary-text">Page not found</h1>
      <p className="text-boardwalk-secondary-text max-w-xs">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <Link to="/" className="btn-primary px-6 py-3">
        Back to home
      </Link>
    </div>
  );
}

export default NotFoundPage;
