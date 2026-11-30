'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';

import {
  Search,
  ChevronDown,
  MessageCircle,
  ShoppingBag,
  CreditCard,
  Truck,
  RefreshCcw,
  User,
  HelpCircle,
  ArrowRight,
  X
} from 'lucide-react';

const faqCategories = [
  { name: 'All Questions', icon: HelpCircle },
  { name: 'Orders', icon: ShoppingBag },
  { name: 'Payment', icon: CreditCard },
  { name: 'Shipping', icon: Truck },
  { name: 'Returns', icon: RefreshCcw },
  { name: 'Account', icon: User }
];

const faqData = [
  {
    category: 'Orders',
    question: 'How can I place an order?',
    answer:
      'Browse our collections, select your preferred product, choose the available options, and click Add to Cart. Then proceed to checkout, provide your delivery information, and confirm your order.'
  },
  {
    category: 'Orders',
    question: 'Can I modify my order after placing it?',
    answer:
      'If your order has not been processed or shipped, you may be able to modify it. Please contact our support team as soon as possible with your order details.'
  },
  {
    category: 'Orders',
    question: 'How can I track my order?',
    answer:
      'Log in to your Ventora account and visit the My Orders section to check your order status. You can also contact our support team for assistance.'
  },
  {
    category: 'Orders',
    question: 'Can I cancel my order?',
    answer:
      'You can request cancellation before your order is shipped. Please contact our customer support team as soon as possible.'
  },
  {
    category: 'Payment',
    question: 'What payment methods do you accept?',
    answer:
      'We support Cash on Delivery, bKash, Nagad, Visa, and Mastercard, depending on the payment options available during checkout.'
  },
  {
    category: 'Payment',
    question: 'Is online payment secure?',
    answer:
      'We aim to provide a secure checkout experience. Always verify that you are using the official Ventora website before entering payment information.'
  },
  {
    category: 'Payment',
    question: 'Can I pay with Cash on Delivery?',
    answer:
      'Cash on Delivery may be available for eligible delivery locations. You can check availability during checkout.'
  },
  {
    category: 'Shipping',
    question: 'How long does delivery take?',
    answer:
      'Estimated delivery is generally 2-3 business days inside Dhaka and 3-5 business days outside Dhaka. Actual delivery times may vary depending on location and courier availability.'
  },
  {
    category: 'Shipping',
    question: 'Do you deliver outside Dhaka?',
    answer:
      'Yes, Ventora aims to deliver products across Bangladesh, subject to courier service availability in your area.'
  },
  {
    category: 'Shipping',
    question: 'How much is the delivery charge?',
    answer:
      'Delivery charges depend on your location and order details. The applicable delivery charge will be displayed during checkout.'
  },
  {
    category: 'Returns',
    question: 'Can I return a product?',
    answer:
      'Eligible products may be returned according to our return policy. Products should meet the applicable return conditions. Please contact support for assistance.'
  },
  {
    category: 'Returns',
    question: 'Can I exchange a product?',
    answer:
      'Exchange requests may be accepted for eligible products, subject to stock availability and our exchange policy.'
  },
  {
    category: 'Returns',
    question: 'What should I do if I receive a damaged product?',
    answer:
      'Please contact our support team with your order details and clear photos of the damaged product so we can review your request.'
  },
  {
    category: 'Account',
    question: 'How do I create a Ventora account?',
    answer:
      'Click the Login option in the navbar and choose the registration option. Complete the required information to create your account.'
  },
  {
    category: 'Account',
    question: 'I forgot my password. What should I do?',
    answer:
      'Visit the login page and use the Forgot Password option if available. Follow the instructions to reset your password.'
  },
  {
    category: 'Account',
    question: 'Can I update my account information?',
    answer:
      'You can manage your account information from the My Account section, depending on the profile features available on your account.'
  }
];

export default function FAQPage() {
  const [activeCategory, setActiveCategory] = useState('All Questions');
  const [searchQuery, setSearchQuery] = useState('');
  const [openIndex, setOpenIndex] = useState(0);

  const filteredFaqs = useMemo(() => {
    return faqData.filter(faq => {
      const matchesCategory =
        activeCategory === 'All Questions' || faq.category === activeCategory;

      const search = searchQuery.toLowerCase().trim();

      const matchesSearch =
        faq.question.toLowerCase().includes(search) ||
        faq.answer.toLowerCase().includes(search);

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  const handleCategoryChange = category => {
    setActiveCategory(category);
    setOpenIndex(0);
  };

  const handleSearch = value => {
    setSearchQuery(value);
    setOpenIndex(0);
  };

  return (
    <main className="min-h-screen bg-[#faf8f5]">
      {/* Hero Section */}
      <section className="bg-[#e8dcc8] px-6 py-16 md:py-24 text-center">
        <div className="max-w-3xl mx-auto">
          <span className="inline-block text-red-500 text-xs font-bold uppercase tracking-[0.25em] mb-4">
            Customer Support
          </span>

          <h1 className="text-4xl md:text-6xl font-bold text-primary tracking-tight">
            Frequently Asked <span className="text-red-500">Questions</span>
          </h1>

          <p className="text-gray-600 mt-5 text-sm md:text-base leading-relaxed max-w-xl mx-auto">
            Everything you need to know about shopping with Ventora. Find quick
            answers to your questions below.
          </p>

          {/* Search */}
          <div className="relative max-w-xl mx-auto mt-9">
            <Search
              size={21}
              className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={searchQuery}
              onChange={e => handleSearch(e.target.value)}
              placeholder="Search your questions..."
              className="w-full pl-14 pr-12 py-4 rounded-xl bg-white border border-[#d4c4a8] shadow-sm text-primary placeholder:text-gray-400 focus:outline-none focus:ring-4 focus:ring-red-500/10 focus:border-red-400 transition-all duration-300"
            />

            {searchQuery && (
              <button
                onClick={() => handleSearch('')}
                aria-label="Clear search"
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500 transition-colors"
              >
                <X size={19} />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* FAQ Content */}
      <section className="max-w-7xl mx-auto px-5 md:px-10 py-16">
        {/* Section Heading */}
        <div className="text-center mb-10">
          <span className="text-red-500 text-xs font-bold uppercase tracking-[0.2em]">
            Help Center
          </span>

          <h2 className="text-3xl md:text-4xl font-bold text-primary mt-2">
            How Can We Help?
          </h2>

          <p className="text-gray-500 text-sm mt-3">
            Choose a category to find the answers you need.
          </p>
        </div>

        {/* Categories */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {faqCategories.map(({ name, icon: Icon }) => (
            <button
              key={name}
              onClick={() => handleCategoryChange(name)}
              className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium border transition-all duration-300 hover:-translate-y-1 ${
                activeCategory === name
                  ? 'bg-red-500 text-white border-red-500 shadow-lg shadow-red-500/20'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-red-400 hover:text-red-500'
              }`}
            >
              <Icon size={17} />
              {name}
            </button>
          ))}
        </div>

        {/* FAQ List */}
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-lg font-semibold text-primary">
              {activeCategory === 'All Questions'
                ? 'All Questions'
                : activeCategory}
            </h3>

            <span className="text-xs text-gray-500">
              {filteredFaqs.length} Questions Found
            </span>
          </div>

          <div className="space-y-4">
            {filteredFaqs.length > 0 ? (
              filteredFaqs.map((faq, index) => (
                <div
                  key={`${faq.category}-${faq.question}`}
                  className={`bg-white border rounded-2xl overflow-hidden transition-all duration-300 ${
                    openIndex === index
                      ? 'border-red-300 shadow-lg shadow-red-500/5'
                      : 'border-gray-200 hover:border-red-200'
                  }`}
                >
                  <button
                    onClick={() =>
                      setOpenIndex(openIndex === index ? null : index)
                    }
                    className="w-full flex items-center justify-between gap-4 p-5 md:p-6 text-left"
                    aria-expanded={openIndex === index}
                  >
                    <div className="flex items-start gap-4">
                      <span
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-sm font-bold transition-colors ${
                          openIndex === index
                            ? 'bg-red-500 text-white'
                            : 'bg-gray-100 text-gray-500'
                        }`}
                      >
                        {String(index + 1).padStart(2, '0')}
                      </span>

                      <div>
                        <span className="text-[10px] uppercase tracking-wider font-semibold text-red-500">
                          {faq.category}
                        </span>

                        <h4 className="font-semibold text-primary text-sm md:text-base mt-1">
                          {faq.question}
                        </h4>
                      </div>
                    </div>

                    <ChevronDown
                      size={20}
                      className={`shrink-0 transition-all duration-300 ${
                        openIndex === index
                          ? 'rotate-180 text-red-500'
                          : 'text-gray-400'
                      }`}
                    />
                  </button>

                  {openIndex === index && (
                    <div className="px-5 md:px-6 pb-6 pl-[4.5rem]">
                      <div className="border-t border-gray-100 pt-4">
                        <p className="text-gray-500 text-sm leading-7">
                          {faq.answer}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="bg-white rounded-2xl border border-gray-200 py-16 text-center">
                <Search size={40} className="mx-auto text-gray-300 mb-4" />

                <h3 className="text-lg font-semibold text-primary">
                  No Questions Found
                </h3>

                <p className="text-gray-500 text-sm mt-2">
                  Try searching with different keywords.
                </p>

                <button
                  onClick={() => {
                    handleSearch('');
                    handleCategoryChange('All Questions');
                  }}
                  className="mt-5 text-red-500 text-sm font-semibold hover:text-red-700 transition-colors"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Contact Support Section */}
      <section className="px-5 md:px-10 pb-20">
        <div className="max-w-5xl mx-auto bg-[#e8dcc8] rounded-3xl px-6 py-12 md:py-16 text-center">
          <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-sm">
            <MessageCircle size={26} className="text-red-500" />
          </div>

          <span className="text-red-500 text-xs font-bold uppercase tracking-[0.2em]">
            Need More Help?
          </span>

          <h2 className="text-2xl md:text-4xl font-bold text-primary mt-3">
            Still Have Questions?
          </h2>

          <p className="text-gray-600 text-sm mt-4 max-w-lg mx-auto leading-relaxed">
            Can't find the answer you're looking for? Our support team is here
            to help you.
          </p>

          <Link
            href="/contact"
            className="inline-flex items-center gap-2 mt-8 px-7 py-4 bg-red-500 text-white rounded-xl font-semibold text-sm hover:bg-red-600 hover:shadow-lg hover:shadow-red-500/20 hover:-translate-y-1 transition-all duration-300"
          >
            Contact Support
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </main>
  );
}
