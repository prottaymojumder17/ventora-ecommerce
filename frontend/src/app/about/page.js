import Link from 'next/link';

export default function AboutPage() {
  return (
    <main className="bg-background min-h-screen pb-20 w-full">
      {/* Header */}
      <div className="bg-primary text-white py-20">
        <div className="container-custom text-center">
          <h1 className="text-4xl md:text-5xl font-light mb-4">
            About Ventora
          </h1>
          <p className="text-gray-300 max-w-2xl mx-auto">
            Redefining everyday style with timeless pieces and unparalleled
            quality.
          </p>
        </div>
      </div>

      <div className="container-custom py-16">
        <div className="bg-surface rounded-2xl border border-muted shadow-sm p-8 md:p-12 mb-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-light text-primary mb-6">
                Our Story
              </h2>
              <p className="text-gray-600 mb-4 leading-relaxed">
                Founded in 2026, Ventora was born out of a simple idea: that
                fashion should be accessible, comfortable, and timeless. We
                noticed a gap in the market for premium-quality clothing that
                doesn't compromise on style or ethics.
              </p>
              <p className="text-gray-600 mb-4 leading-relaxed">
                What started as a small project has now grown into a community
                of style-conscious individuals who value quality over quantity.
                We meticulously curate every piece in our collection, ensuring
                that each item meets our strict standards for fabric, fit, and
                finish.
              </p>
              <p className="text-gray-600 leading-relaxed">
                Our mission remains unchanged: to provide you with pieces that
                not only look good but feel extraordinary, helping you express
                your unique self with confidence.
              </p>
            </div>
            <div className="h-[400px] rounded-xl overflow-hidden bg-gray-100">
              <img
                src="https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?q=80&w=1000&auto=format&fit=crop"
                alt="Our Story"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Values Section */}
        <div className="text-center mb-12">
          <h2 className="text-3xl font-light text-primary mb-2">
            Our Core Values
          </h2>
          <p className="text-gray-500">
            The principles that guide everything we do.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-surface p-8 rounded-xl border border-muted text-center shadow-sm">
            <div className="w-16 h-16 bg-accent/10 text-accent rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-2xl font-bold">1</span>
            </div>
            <h3 className="text-lg font-medium text-primary mb-3">
              Uncompromising Quality
            </h3>
            <p className="text-gray-500 text-sm leading-relaxed">
              We source only the finest materials and work with skilled artisans
              to create products that last.
            </p>
          </div>
          <div className="bg-surface p-8 rounded-xl border border-muted text-center shadow-sm">
            <div className="w-16 h-16 bg-accent/10 text-accent rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-2xl font-bold">2</span>
            </div>
            <h3 className="text-lg font-medium text-primary mb-3">
              Timeless Design
            </h3>
            <p className="text-gray-500 text-sm leading-relaxed">
              We design pieces that transcend trends, ensuring your wardrobe
              remains relevant year after year.
            </p>
          </div>
          <div className="bg-surface p-8 rounded-xl border border-muted text-center shadow-sm">
            <div className="w-16 h-16 bg-accent/10 text-accent rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-2xl font-bold">3</span>
            </div>
            <h3 className="text-lg font-medium text-primary mb-3">
              Customer First
            </h3>
            <p className="text-gray-500 text-sm leading-relaxed">
              Your satisfaction is our priority. From easy returns to dedicated
              support, we are here for you.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
