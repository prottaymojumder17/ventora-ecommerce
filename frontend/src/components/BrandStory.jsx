import Link from 'next/link';

export default function BrandStory() {
  return (
    <section className="container-custom py-20">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center bg-surface rounded-2xl p-8 md:p-12 border border-muted shadow-sm">
        {/* Image */}
        <div className="h-[400px] rounded-xl overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?q=80&w=1000&auto=format&fit=crop"
            alt="Our Story"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Content */}
        <div>
          <span className="text-accent font-semibold tracking-widest uppercase text-sm mb-2 block">
            Our Story
          </span>
          <h2 className="text-4xl font-light text-primary mb-6 leading-tight">
            Crafted with Passion, <br /> Designed for You
          </h2>
          <p className="text-gray-600 mb-6 leading-relaxed">
            At Ventora, we believe that fashion is more than just clothing—it's
            a form of self-expression. Founded in 2026, our mission has been to
            curate timeless pieces that seamlessly blend modern aesthetics with
            unparalleled comfort.
          </p>
          <p className="text-gray-600 mb-8 leading-relaxed">
            Every stitch, every fabric, and every design is carefully selected
            to ensure you not only look good but feel extraordinary. Join us in
            redefining everyday style.
          </p>
          <Link
            href="/about"
            className="bg-primary text-white px-8 py-3 rounded font-medium hover:bg-black transition-colors inline-block"
          >
            Learn More
          </Link>
        </div>
      </div>
    </section>
  );
}
