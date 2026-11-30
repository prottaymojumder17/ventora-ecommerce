import Link from 'next/link';
import { SearchX } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="min-h-screen bg-background flex flex-col items-center justify-center px-4 w-full">
      <div className="text-center max-w-md">
        <SearchX size={80} className="text-gray-300 mx-auto mb-6" />
        <h1 className="text-6xl font-light text-primary mb-4">404</h1>
        <h2 className="text-2xl font-medium text-primary mb-4">
          Page Not Found
        </h2>
        <p className="text-gray-500 mb-8">
          Oops! The page you are looking for doesn't exist or has been moved.
        </p>
        <Link
          href="/"
          className="bg-primary text-white px-8 py-3 rounded font-medium hover:bg-black transition-colors inline-block uppercase tracking-wider text-sm"
        >
          Back to Home
        </Link>
      </div>
    </main>
  );
}
