import Link from 'next/link';

export default function FullWidthBanner() {
  return (
    <section className="container-custom my-16">
      <div className="relative w-full h-[400px] rounded-2xl overflow-hidden group">
        <img
          src="https://images.unsplash.com/photo-1469334031218-e382a71b716b?q=80&w=2000&auto=format&fit=crop"
          alt="Exclusive Collection"
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-transparent"></div>
        <div className="absolute inset-0 p-10 md:p-20 flex flex-col justify-center items-start max-w-2xl">
          <span className="text-accent font-medium tracking-widest uppercase mb-4 text-sm">
            Exclusive Collection
          </span>
          <h2 className="text-white text-4xl md:text-6xl font-light mb-6 leading-tight">
            Elevate Your <br /> Everyday Style
          </h2>
          <p className="text-gray-300 mb-8 max-w-md">
            Discover premium quality pieces designed for the modern individual.
            Limited stock available.
          </p>
          <Link
            href="/shop"
            className="bg-white text-primary px-8 py-3 text-sm font-medium rounded hover:bg-gray-100 transition-colors"
          >
            Shop The Collection
          </Link>
        </div>
      </div>
    </section>
  );
}
