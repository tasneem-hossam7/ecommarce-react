import FeaturedProducts from "./_components/Featured Products/FeaturedProducts";
import HeroSlider from "./_components/HeroSlider/HeroSlider";
import Features from "./_components/Features/Features";
import Category from "./_components/category/Category";
import Offers from "./_components/Offers/Offers";
import Newsletter from "./_components/Newsletter/Newsletter";
import ServiceFeatures from "./_components/ServiceFeatures/ServiceFeatures";


export default function Home() {
  return (
    <>
      <HeroSlider />
      <Features />
      <Category />
      <Offers />
      <FeaturedProducts query={{ limit: "40" }} />
      <Newsletter />
      <ServiceFeatures />
    </>
  );
}
