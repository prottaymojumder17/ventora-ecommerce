import Link from 'next/link';

export default function PromoBanners() {
  return (
    <section className="container-custom py-10">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Banner 1 */}
        <div className="relative h-[350px] rounded-2xl overflow-hidden group">
          <img
            src="https://images.unsplash.com/photo-1591561954557-26941169b49e?q=80&w=1000&auto=format&fit=crop"
            alt="Sale Banner"
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-black/20"></div>
          <div className="absolute inset-0 p-10 flex flex-col justify-center items-start">
            <span className="text-white text-sm font-medium mb-2 bg-black/50 px-3 py-1 rounded-full backdrop-blur-sm">
              Limited Time
            </span>
            <h3 className="text-white text-3xl font-light mb-6 max-w-xs">
              Up to 50% Off <br /> Summer Collection
            </h3>
            <Link
              href="/sale"
              className="bg-white text-primary px-6 py-2 text-sm font-medium rounded hover:bg-gray-100 transition-colors"
            >
              Shop Now
            </Link>
          </div>
        </div>

        {/* Banner 2 */}
        <div className="relative h-[350px] rounded-2xl overflow-hidden group">
          <img
            src="https://images.unsplash.com/photo-1511499767150-a48a237f0083?q=80&w=1000&auto=format&fit=crop"
            alt="New Arrivals"
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-black/20"></div>
          <div className="absolute inset-0 p-10 flex flex-col justify-center items-start">
            <span className="text-white text-sm font-medium mb-2 bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm">
              New Arrivals
            </span>
            <h3 className="text-white text-3xl font-light mb-6 max-w-xs">
              Fresh Styles <br /> Just Dropped
            </h3>
            <Link
              href="/new"
              className="bg-white text-primary px-6 py-2 text-sm font-medium rounded hover:bg-gray-100 transition-colors"
            >
              Explore Now
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
