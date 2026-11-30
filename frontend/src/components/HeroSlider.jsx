'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';

const slides = [
  {
    image:
      'https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=2070&auto=format&fit=crop',
    subtitle: 'New Season 2026',
    title: 'Timeless Style Modern Living',
    desc: 'Curated collections for every moment. Elevate your everyday with pieces that inspire.'
  },
  {
    image:
      'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=2070&auto=format&fit=crop',
    subtitle: 'Exclusive Collection',
    title: 'Elevate Your Everyday Style',
    desc: 'Discover premium quality pieces designed for the modern individual.'
  },
  {
    image:
      'https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=2070&auto=format&fit=crop',
    subtitle: 'Summer Sale',
    title: 'Up to 50% Off New Arrivals',
    desc: "Don't miss out on our biggest sale of the season. Limited stock available."
  }
];

export default function HeroSlider() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide(prev => (prev === slides.length - 1 ? 0 : prev + 1));
    }, 5000); // Change slide every 5 seconds
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="w-full relative h-[85vh] min-h-[600px] flex items-center overflow-hidden">
      {/* Slides */}
      {slides.map((slide, index) => (
        <div
          key={index}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            index === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'
          }`}
        >
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url("${slide.image}")` }}
          >
            <div className="absolute inset-0 bg-black/40"></div>
          </div>

          <div className="container-custom relative z-10 text-white w-full h-full flex flex-col justify-center">
            <div className="max-w-2xl">
              <p className="text-xs md:text-sm font-medium tracking-widest uppercase mb-4 text-gray-200">
                {slide.subtitle}
              </p>
              <h1 className="text-5xl sm:text-6xl md:text-8xl font-light leading-tight mb-6">
                {slide.title}
              </h1>
              <p className="text-base md:text-lg mb-8 text-gray-200 max-w-md leading-relaxed">
                {slide.desc}
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href="/shop"
                  className="bg-white text-primary px-8 py-3 text-sm font-medium rounded hover:bg-gray-100 transition-colors text-center"
                >
                  Shop Collection
                </Link>
                <Link
                  href="/explore"
                  className="border border-white text-white px-8 py-3 text-sm font-medium rounded hover:bg-white/10 transition-colors text-center"
                >
                  Explore New In
                </Link>
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Slider Dots */}
      <div className="absolute bottom-8 left-0 right-0 z-20 flex justify-center space-x-3">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`w-3 h-3 rounded-full transition-colors ${
              index === currentSlide ? 'bg-white' : 'bg-white/50 hover:bg-white'
            }`}
          />
        ))}
      </div>
    </section>
  );
}
