import HeroSlider from '../components/HeroSlider';
import FeaturesBanner from '../components/FeaturesBanner';
import CategorySection from '../components/CategorySection';
import PopularProducts from '../components/PopularProducts';
import PromoBanners from '../components/PromoBanners';
import NewArrivals from '../components/NewArrivals';
import BestSellers from '../components/BestSellers';
import FullWidthBanner from '../components/FullWidthBanner';
import BrandStory from '../components/BrandStory';
import FlashSale from '../components/FlashSale';
import Newsletter from '../components/Newsletter';

export default function Home() {
  return (
    <main className="bg-background pb-0 w-full overflow-x-clip">
      <HeroSlider />

      <div className="w-full px-3 sm:px-6 lg:px-10">
        <FeaturesBanner />

        <div className="bg-surface shadow-sm border-y border-muted rounded-2xl my-6 w-full">
          <CategorySection />
        </div>

        <FlashSale />

        <PopularProducts />
        <PromoBanners />
        <NewArrivals />
        <FullWidthBanner />
        <BestSellers />
        <BrandStory />
      </div>

      <Newsletter />
    </main>
  );
}
