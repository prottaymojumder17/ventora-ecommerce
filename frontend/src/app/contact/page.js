'use client';
import { useState, useEffect } from 'react';
import { Mail, Phone, MapPin, Send, Clock } from 'lucide-react';
import Toast from '@/components/Toast';

export const SETTINGS_KEY = 'ventora_store_settings_v1';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [showToast, setShowToast] = useState(false);

  // State for dynamic contact info
  const [contactInfo, setContactInfo] = useState({
    address: '123 Fashion Street, Gulshan, Dhaka 1212, Bangladesh',
    email: 'support@ventora.com',
    phone: '+880 1712 345678'
  });

  // Load contact info from localStorage
  useEffect(() => {
    const loadSettings = () => {
      try {
        const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || 'null');
        const savedCms = JSON.parse(
          localStorage.getItem('ventora_cms_v1') || 'null'
        );

        setContactInfo({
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
      } catch {
        // fallback to defaults
      }
    };

    loadSettings();

    // Listen for updates from the admin settings page
    window.addEventListener('ventora-settings-updated', loadSettings);
    return () =>
      window.removeEventListener('ventora-settings-updated', loadSettings);
  }, []);

  const handleSubmit = e => {
    e.preventDefault();
    setSubmitted(true);
    setShowToast(true);
    setTimeout(() => setSubmitted(false), 5000);
    setFormData({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <main className="bg-background min-h-screen pb-20 w-full">
      <div className="bg-primary text-white py-20">
        <div className="container-custom text-center">
          <h1 className="text-4xl md:text-5xl font-light mb-4">Contact Us</h1>
          <p className="text-gray-300 max-w-2xl mx-auto">
            We'd love to hear from you. Reach out with any questions or
            feedback.
          </p>
        </div>
      </div>

      <div className="container-custom py-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contact Info Cards - DYNAMIC */}
          <div className="space-y-6">
            <div className="bg-surface p-6 rounded-xl border border-muted shadow-sm flex items-start gap-4">
              <div className="w-12 h-12 bg-accent/10 text-accent rounded-full flex items-center justify-center flex-shrink-0">
                <MapPin size={24} />
              </div>
              <div>
                <h3 className="font-medium text-primary mb-1">Our Location</h3>
                <p className="text-gray-500 text-sm">{contactInfo.address}</p>
              </div>
            </div>

            <div className="bg-surface p-6 rounded-xl border border-muted shadow-sm flex items-start gap-4">
              <div className="w-12 h-12 bg-accent/10 text-accent rounded-full flex items-center justify-center flex-shrink-0">
                <Phone size={24} />
              </div>
              <div>
                <h3 className="font-medium text-primary mb-1">Phone Number</h3>
                <p className="text-gray-500 text-sm">{contactInfo.phone}</p>
              </div>
            </div>

            <div className="bg-surface p-6 rounded-xl border border-muted shadow-sm flex items-start gap-4">
              <div className="w-12 h-12 bg-accent/10 text-accent rounded-full flex items-center justify-center flex-shrink-0">
                <Mail size={24} />
              </div>
              <div>
                <h3 className="font-medium text-primary mb-1">Email Address</h3>
                <p className="text-gray-500 text-sm">{contactInfo.email}</p>
              </div>
            </div>

            <div className="bg-surface p-6 rounded-xl border border-muted shadow-sm flex items-start gap-4">
              <div className="w-12 h-12 bg-accent/10 text-accent rounded-full flex items-center justify-center flex-shrink-0">
                <Clock size={24} />
              </div>
              <div>
                <h3 className="font-medium text-primary mb-1">Working Hours</h3>
                <p className="text-gray-500 text-sm">
                  Sat - Thu: 10AM - 8PM
                  <br />
                  Friday: Closed
                </p>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            <div className="bg-surface p-8 md:p-10 rounded-2xl border border-muted shadow-sm h-full">
              <h2 className="text-2xl font-light text-primary mb-6">
                Send Us a Message
              </h2>

              {submitted && (
                <div className="bg-green-50 text-green-700 p-4 rounded-lg mb-6 text-sm flex items-center gap-2">
                  <Send size={16} /> Your message has been sent successfully!
                  We'll get back to you soon.
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={e =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className="w-full px-4 py-3 border border-muted rounded focus:outline-none focus:border-accent bg-background"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Your Email
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={e =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      className="w-full px-4 py-3 border border-muted rounded focus:outline-none focus:border-accent bg-background"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Subject
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.subject}
                    onChange={e =>
                      setFormData({ ...formData, subject: e.target.value })
                    }
                    className="w-full px-4 py-3 border border-muted rounded focus:outline-none focus:border-accent bg-background"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Message
                  </label>
                  <textarea
                    required
                    rows="5"
                    value={formData.message}
                    onChange={e =>
                      setFormData({ ...formData, message: e.target.value })
                    }
                    className="w-full px-4 py-3 border border-muted rounded focus:outline-none focus:border-accent bg-background"
                  ></textarea>
                </div>
                <button
                  type="submit"
                  className="bg-primary text-white px-8 py-4 rounded font-medium hover:bg-black transition-colors flex items-center justify-center gap-2 w-full md:w-auto"
                >
                  <Send size={18} /> Send Message
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {showToast && (
        <Toast
          message="Message sent! We'll contact you soon."
          onClose={() => setShowToast(false)}
        />
      )}
    </main>
  );
}
