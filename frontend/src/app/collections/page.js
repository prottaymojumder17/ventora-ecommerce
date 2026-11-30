'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { buildShopUrl } from '@/lib/catalogFilter';

const COLLECTIONS = [
  {
    title: 'Summer Essentials',
    desc: 'Lightweight and breathable fabrics for the hot days.',
    img: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=800&auto=format&fit=crop',
    href: buildShopUrl({ tag: 'summer' })
  },
  {
    title: 'Winter Layering',
    desc: 'Stay warm without compromising on style.',
    img: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=800&auto=format&fit=crop',
    href: buildShopUrl({ tag: 'winter' })
  },
  {
    title: 'Everyday Basics',
    desc: 'Your go-to pieces for daily wear.',
    img: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?q=80&w=800&auto=format&fit=crop',
    href: buildShopUrl({ tag: 'essentials' })
  }
];

export default function CollectionsPage() {
  return (
    <main className="bg-background min-h-screen pb-20 w-full">
      <div className="bg-primary text-white py-10">
        <div className="container-custom text-center">
          <h1 className="text-4xl md:text-5xl font-light mb-4">
            Our Collections
          </h1>
          <p className="text-gray-300 max-w-lg mx-auto">
            Curated selections for every season and occasion.
          </p>
        </div>
      </div>

      <div className="container-custom py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        {COLLECTIONS.map((col, idx) => (
          <Link
            key={idx}
            href={col.href}
            className="group relative h-[400px] rounded-2xl overflow-hidden shadow-lg block"
          >
            <img
              src={col.img}
              alt={col.title}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent flex flex-col justify-end p-8">
              <h3 className="text-white text-2xl font-light mb-2">
                {col.title}
              </h3>
              <p className="text-gray-300 text-sm mb-6">{col.desc}</p>
              <span className="text-white font-medium inline-flex items-center gap-2 group-hover:text-accent transition-colors">
                Explore Collection <ArrowRight size={16} />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
