export default function TermsPage() {
  return (
    <main className="bg-background min-h-screen pb-20 w-full">
      <div className="bg-primary text-white py-20">
        <div className="container-custom text-center">
          <h1 className="text-4xl md:text-5xl font-light mb-4">
            Terms & Conditions
          </h1>
          <p className="text-gray-300">Last updated: January 2024</p>
        </div>
      </div>

      <div className="container-custom py-16">
        <div className="bg-surface p-8 md:p-12 rounded-2xl border border-muted shadow-sm max-w-4xl mx-auto prose prose-gray">
          <p className="text-gray-600 mb-6">
            Welcome to Ventora. By accessing or using our website, you agree to
            be bound by these Terms and Conditions. Please read them carefully
            before making a purchase.
          </p>

          <h2 className="text-xl font-semibold text-primary mt-8 mb-4">
            1. Use of Our Website
          </h2>
          <p className="text-gray-600 mb-6">
            You must be at least 18 years old to make a purchase on our website.
            You agree to provide accurate, current, and complete information
            during the registration and checkout process.
          </p>

          <h2 className="text-xl font-semibold text-primary mt-8 mb-4">
            2. Pricing and Availability
          </h2>
          <p className="text-gray-600 mb-6">
            All prices are listed in Bangladeshi Taka (৳). We reserve the right
            to change prices at any time without prior notice. Products are
            subject to availability, and we may limit quantities per order.
          </p>

          <h2 className="text-xl font-semibold text-primary mt-8 mb-4">
            3. Order Acceptance
          </h2>
          <p className="text-gray-600 mb-6">
            Your receipt of an electronic order confirmation does not signify
            our acceptance of your order. We reserve the right to refuse or
            cancel any order for any reason, including limitations on quantities
            available, inaccuracies in product information, or suspected fraud.
          </p>

          <h2 className="text-xl font-semibold text-primary mt-8 mb-4">
            4. Shipping and Delivery
          </h2>
          <p className="text-gray-600 mb-6">
            We aim to deliver your order within the estimated timeframe.
            However, delivery times are not guaranteed and may be subject to
            delays beyond our control (such as weather or courier issues). Title
            and risk of loss pass to you upon delivery.
          </p>

          <h2 className="text-xl font-semibold text-primary mt-8 mb-4">
            5. Returns and Refunds
          </h2>
          <p className="text-gray-600 mb-6">
            We offer a 30-day return policy for unused items in their original
            packaging. Refunds will be processed to the original payment method
            or as store credit. Please refer to our Return Policy page for more
            details.
          </p>

          <h2 className="text-xl font-semibold text-primary mt-8 mb-4">
            6. Intellectual Property
          </h2>
          <p className="text-gray-600 mb-6">
            All content on this website, including images, logos, text, and
            designs, is the property of Ventora and is protected by copyright
            laws. You may not use our content without prior written permission.
          </p>

          <h2 className="text-xl font-semibold text-primary mt-8 mb-4">
            7. Contact Information
          </h2>
          <p className="text-gray-600">
            If you have any questions about these Terms, please contact us at{' '}
            <a
              href="mailto:legal@ventora.com"
              className="text-accent hover:underline"
            >
              legal@ventora.com
            </a>
            .
          </p>
        </div>
      </div>
    </main>
  );
}
