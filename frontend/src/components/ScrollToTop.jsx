'use client';
import { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';

export default function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      // Total scrollable height
      const totalHeight =
        document.documentElement.scrollHeight - window.innerHeight;

      // Current scroll position
      const scrollPosition = window.scrollY;

      // Calculate progress percentage (0 to 100)
      const progress =
        totalHeight > 0 ? (scrollPosition / totalHeight) * 100 : 0;

      setScrollProgress(progress);

      // Show button after scrolling 100px
      if (window.scrollY > 100) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  // SVG Circle Calculations
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (scrollProgress / 100) * circumference;

  return (
    <button
      onClick={scrollToTop}
      className={`fixed bottom-8 right-8 z-[100] w-14 h-14 bg-surface rounded-full shadow-lg flex items-center justify-center transition-all duration-300 ${
        isVisible
          ? 'opacity-100 translate-y-0'
          : 'opacity-0 translate-y-10 pointer-events-none'
      }`}
      aria-label="Scroll to top"
    >
      {/* Background Circle */}
      <div className="absolute inset-0 rounded-full bg-white border border-muted shadow-inner"></div>

      {/* SVG Progress Ring */}
      <svg
        className="absolute inset-0 w-full h-full transform -rotate-90"
        viewBox="0 0 56 56"
      >
        {/* Background Track */}
        <circle
          cx="28"
          cy="28"
          r={radius}
          fill="transparent"
          stroke="#EFEBE5" // muted color
          strokeWidth="3"
        />
        {/* Progress Line */}
        <circle
          cx="28"
          cy="28"
          r={radius}
          fill="transparent"
          stroke="#A67B5B" // accent color
          strokeWidth="3"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-150 ease-out"
        />
      </svg>

      {/* Arrow Icon */}
      <ArrowUp
        size={20}
        className="relative z-10 text-primary hover:text-accent transition-colors"
      />
    </button>
  );
}
