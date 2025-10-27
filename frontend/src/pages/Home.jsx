// src/pages/Home.jsx
import Navbar from "../components/Navbar";
import HeroBanner from "../components/HeroBanner";
import CategoryGrid from "../components/CategoryGrid";
import InfoStrip from "../components/InfoStrip";
import PromoBanner from "../components/PromoBanner";
import FeaturedProducts from "../components/FeaturedProducts";
import RoyalCollection from "../components/RoyalCollection";

export default function Home() {
  return (
    <div>
      <Navbar />
      <HeroBanner />
      <CategoryGrid />
      <InfoStrip />
      <PromoBanner />
      <FeaturedProducts />
      <RoyalCollection />
    </div>
  );
}
