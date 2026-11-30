import Link from 'next/link';
import { Compass, ArrowRight } from 'lucide-react';

export default function ExplorePage() {
  return (
    <main className="bg-background min-h-screen pb-20 w-full">
      <div className="bg-primary text-white py-20">
        <div className="container-custom text-center">
          <Compass size={64} className="mx-auto mb-6 text-accent" />
          <h1 className="text-4xl md:text-5xl font-light mb-4">
            Explore Ventora
          </h1>
          <p className="text-gray-300 max-w-2xl mx-auto text-lg">
            Discover new styles, read our story, and find your next favorite
            piece.
          </p>
        </div>
      </div>

      <div className="container-custom py-16 text-center">
        <h2 className="text-2xl font-light mb-8">Ready to find your style?</h2>
        <Link
          href="/shop"
          className="bg-primary text-white px-10 py-4 rounded-lg font-medium hover:bg-black transition-colors inline-flex items-center gap-2"
        >
          Browse All Products <ArrowRight size={20} />
        </Link>
      </div>
    </main>
  );
}
