export default function PrivacyPage() {
  return (
    <main className="bg-background min-h-screen pb-20 w-full">
      <div className="bg-primary text-white py-20">
        <div className="container-custom text-center">
          <h1 className="text-4xl md:text-5xl font-light mb-4">
            Privacy Policy
          </h1>
          <p className="text-gray-300">Last updated: January 2024</p>
        </div>
      </div>

      <div className="container-custom py-16">
        <div className="bg-surface p-8 md:p-12 rounded-2xl border border-muted shadow-sm max-w-4xl mx-auto prose prose-gray">
          <p className="text-gray-600 mb-6">
            At Ventora, we take your privacy seriously. This Privacy Policy
            explains how we collect, use, disclose, and safeguard your
            information when you visit our website or make a purchase.
          </p>

          <h2 className="text-xl font-semibold text-primary mt-8 mb-4">
            1. Information We Collect
          </h2>
          <p className="text-gray-600 mb-4">
            We may collect information about you in a variety of ways,
            including:
          </p>
          <ul className="list-disc pl-6 text-gray-600 space-y-2 mb-6">
            <li>
              <strong>Personal Data:</strong> Name, email address, phone number,
              shipping address, and payment information when you make a
              purchase.
            </li>
            <li>
              <strong>Account Data:</strong> Username and password when you
              register on our site.
            </li>
            <li>
              <strong>Usage Data:</strong> Information about how you interact
              with our website, such as IP address, browser type, and pages
              visited.
            </li>
          </ul>

          <h2 className="text-xl font-semibold text-primary mt-8 mb-4">
            2. How We Use Your Information
          </h2>
          <p className="text-gray-600 mb-4">
            We use the information we collect to:
          </p>
          <ul className="list-disc pl-6 text-gray-600 space-y-2 mb-6">
            <li>Process and fulfill your orders.</li>
            <li>
              Communicate with you about your orders, products, and promotions.
            </li>
            <li>Improve our website and customer experience.</li>
            <li>Prevent fraudulent transactions and enhance security.</li>
          </ul>

          <h2 className="text-xl font-semibold text-primary mt-8 mb-4">
            3. Disclosure of Your Information
          </h2>
          <p className="text-gray-600 mb-4">
            We do not sell, trade, or rent your personal information to third
            parties. We may share your information with trusted third-party
            service providers (such as delivery partners and payment processors)
            who assist us in operating our website and serving you.
          </p>

          <h2 className="text-xl font-semibold text-primary mt-8 mb-4">
            4. Security of Your Information
          </h2>
          <p className="text-gray-600 mb-6">
            We use administrative, technical, and physical security measures to
            protect your personal information. However, no method of
            transmission over the Internet is 100% secure, and we cannot
            guarantee absolute security.
          </p>

          <h2 className="text-xl font-semibold text-primary mt-8 mb-4">
            5. Contact Us
          </h2>
          <p className="text-gray-600">
            If you have questions or comments about this Privacy Policy, please
            contact us at{' '}
            <a
              href="mailto:support@ventora.com"
              className="text-accent hover:underline"
            >
              support@ventora.com
            </a>
            .
          </p>
        </div>
      </div>
    </main>
  );
}
