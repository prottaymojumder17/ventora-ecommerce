'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { MapPin, Mail, Phone, Camera, Video, ChevronDown } from 'lucide-react';

// FAQ Data
const faqs = [
  {
    question: 'How can I place an order?',
    answer:
      'Browse our products, select your preferred item, add it to your cart, and proceed to checkout to complete your order.'
  },
  {
    question: 'What payment methods do you accept?',
    answer:
      'We support bKash, Nagad, Visa, Mastercard, and Cash on Delivery, subject to availability at checkout.'
  },
  {
    question: 'How long does delivery take?',
    answer:
      'Delivery time depends on your location. Inside Dhaka, delivery generally takes 2-3 business days, while outside Dhaka may take 3-5 business days.'
  },
  {
    question: 'Can I return or exchange a product?',
    answer:
      'Yes, eligible products can be returned or exchanged according to our return and exchange policy. Please contact our support team for assistance.'
  },
  {
    question: 'How can I track my order?',
    answer:
      'You can check your order status from your account under the My Orders section.'
  }
];

// Social Media Links
const socialLinks = [
  { name: 'Instagram', href: 'https://www.instagram.com/', icon: Camera },
  { name: 'Facebook', href: 'https://www.facebook.com/', icon: 'facebook' },
  { name: 'TikTok', href: 'https://www.tiktok.com/', icon: 'tiktok' },
  { name: 'YouTube', href: 'https://www.youtube.com/', icon: Video }
];

const paymentMethods = [
  'bKash',
  'Nagad',
  'VISA',
  'Mastercard',
  'Cash on Delivery'
];
const shopLinks = [
  { name: 'Home', href: '/' },
  { name: 'All Products', href: '/shop' },
  { name: 'Men', href: '/men' },
  { name: 'Women', href: '/women' },
  { name: 'Collections', href: '/collections' },
  { name: 'Accessories', href: '/accessories' },
  { name: 'Sale', href: '/sale' }
];
const helpLinks = [
  { name: 'About Us', href: '/about' },
  { name: 'Contact Us', href: '/contact' },
  { name: 'FAQs', href: '/faq' },
  { name: 'Privacy Policy', href: '/privacy' },
  { name: 'Terms & Conditions', href: '/terms' }
];

export default function Footer() {
  const [openFaq, setOpenFaq] = useState(null);
  const [contact, setContact] = useState({
    address: '123 Fashion Street, Gulshan, Dhaka 1212, Bangladesh',
    email: 'support@ventora.com',
    phone: '+880 1712 345678'
  });

  useEffect(() => {
    const loadSettings = () => {
      try {
        const saved = JSON.parse(
          localStorage.getItem('ventora_store_settings_v1') || 'null'
        );
        const savedCms = JSON.parse(
          localStorage.getItem('ventora_cms_v1') || 'null'
        );
        setContact({
          address:
            savedCms?.contact?.address ||
            saved?.address ||
            '123 Fashion Street, Gulshan, Dhaka 1212, Bangladesh',
          email:
            savedCms?.contact?.email ||
            saved?.supportEmail ||
            'support@ventora.com',
          phone:
            savedCms?.contact?.phone ||
            saved?.supportPhone ||
            '+880 1712 345678'
        });
      } catch (err) {}
    };
    loadSettings();
    window.addEventListener('ventora-settings-updated', loadSettings);
    return () =>
      window.removeEventListener('ventora-settings-updated', loadSettings);
  }, []);

  const renderSocialIcon = Icon => {
    if (Icon === 'facebook') {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.6 1.6-1.6h1.7V3.1c-.3 0-1.4-.1-2.7-.1-2.7 0-4.5 1.6-4.5 4.6v2h-3v3.2h3V21h3.9Z" />
        </svg>
      );
    }
    if (Icon === 'tiktok') {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M19.6 8.2a7.1 7.1 0 0 1-4.2-1.4v8.1a5.7 5.7 0 1 1-5.7-5.7c.4 0 .8 0 1.2.1v3.2a2.6 2.6 0 1 0 1.4 2.3V2.5h3.1c.2 2.2 1.8 4 4.2 4.2v1.5Z" />
        </svg>
      );
    }
    return <Icon size={17} />;
  };

  return (
    <footer className="bg-primary text-white pt-16 pb-24 lg:pb-12 mt-10 w-full">
      <div className="w-full px-6 md:px-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 border-b border-white/10 pb-12">
        {/* Brand & Social */}
        <div>
          <Link
            href="/"
            className="inline-block text-2xl font-bold tracking-widest uppercase mb-4 hover:text-red-500 transition-colors duration-300"
          >
            Ventora.
          </Link>
          <p className="text-gray-400 text-sm leading-relaxed mb-6 max-w-xs">
            Curated collections for every moment. Elevate your everyday with
            pieces that inspire.
          </p>
          <div className="flex items-center gap-4">
            {socialLinks.map(({ name, href, icon: Icon }) => (
              <a
                key={name}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={name}
                className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-gray-400 hover:text-red-500 hover:border-red-500 hover:bg-red-500/10 hover:-translate-y-1 hover:scale-110 transition-all duration-300"
              >
                {renderSocialIcon(Icon)}
              </a>
            ))}
          </div>
        </div>

        {/* Shop Links */}
        <div>
          <h4 className="font-semibold text-white mb-5 text-base">Shop</h4>
          <ul className="space-y-3 text-sm text-gray-400">
            {shopLinks.map(item => (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className="inline-block hover:text-red-500 hover:translate-x-1 transition-all duration-300"
                >
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Help Links */}
        <div>
          <h4 className="font-semibold text-white mb-5 text-base">
            Help & Info
          </h4>
          <ul className="space-y-3 text-sm text-gray-400">
            {helpLinks.map(item => (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className="inline-block hover:text-red-500 hover:translate-x-1 transition-all duration-300"
                >
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Dynamic Contact */}
        <div>
          <h4 className="font-semibold text-white mb-5 text-base">
            Contact Us
          </h4>
          <ul className="space-y-4 text-sm text-gray-400">
            <li>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contact.address)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3 group hover:text-red-500 transition-colors duration-300"
              >
                <MapPin
                  size={18}
                  className="text-red-500 shrink-0 mt-0.5 group-hover:scale-110 transition-transform duration-300"
                />
                <span>{contact.address}</span>
              </a>
            </li>
            <li>
              <a
                href={`mailto:${contact.email}`}
                className="flex items-center gap-3 hover:text-red-500 transition-colors duration-300 group"
              >
                <Mail
                  size={18}
                  className="text-red-500 shrink-0 group-hover:scale-110 transition-transform duration-300"
                />
                <span>{contact.email}</span>
              </a>
            </li>
            <li>
              <a
                href={`tel:${contact.phone}`}
                className="flex items-center gap-3 hover:text-red-500 transition-colors duration-300 group"
              >
                <Phone
                  size={18}
                  className="text-red-500 shrink-0 group-hover:scale-110 transition-transform duration-300"
                />
                <span>{contact.phone}</span>
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* FAQ Section */}
      <div className="w-full px-6 md:px-12 py-12 border-b border-white/10">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <span className="text-red-500 text-xs font-semibold uppercase tracking-[0.2em]">
              Need Help?
            </span>
            <h3 className="text-2xl md:text-3xl font-bold mt-2">
              Frequently Asked Questions
            </h3>
            <p className="text-gray-400 text-sm mt-3">
              Find answers to common questions about Ventora.
            </p>
          </div>
          <div className="space-y-3">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div
                  key={index}
                  className="border border-white/10 rounded-xl overflow-hidden hover:border-red-500/40 transition-colors duration-300 bg-white/5"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="w-full flex items-center justify-between gap-4 text-left px-5 py-4 text-sm md:text-base font-medium hover:text-red-500 transition-colors duration-300"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      size={18}
                      className={`shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180 text-red-500' : ''}`}
                    />
                  </button>
                  <div
                    className={`grid transition-all duration-300 ease-in-out ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
                  >
                    <div className="overflow-hidden">
                      <p className="px-5 pb-5 text-sm text-gray-400 leading-relaxed">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-center text-gray-400 text-sm mt-6">
            Still have questions?{' '}
            <Link
              href="/contact"
              className="text-red-500 hover:text-red-400 underline underline-offset-4 transition-colors duration-300"
            >
              Contact our support team
            </Link>
          </p>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="w-full px-6 md:px-12 pt-8 flex flex-col lg:flex-row justify-between items-center gap-6">
        <p className="text-sm text-gray-500 text-center lg:text-left">
          © {new Date().getFullYear()} Ventora. All rights reserved.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          {paymentMethods.map(method => (
            <span
              key={method}
              className="px-3 py-1.5 border border-white/15 rounded-md text-[10px] sm:text-xs font-bold tracking-wide text-gray-400 bg-white/5 hover:text-white hover:border-white/40 transition-colors duration-300"
            >
              {method}
            </span>
          ))}
        </div>
        <div className="flex items-center justify-center gap-4 text-sm text-gray-500">
          <Link
            href="/privacy"
            className="hover:text-red-500 transition-colors duration-300"
          >
            Privacy Policy
          </Link>
          <Link
            href="/terms"
            className="hover:text-red-500 transition-colors duration-300"
          >
            Terms of Service
          </Link>
        </div>
      </div>
    </footer>
  );
}
