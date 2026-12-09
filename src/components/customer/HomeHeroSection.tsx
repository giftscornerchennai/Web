import { getActiveHeroBanners } from "@/services/hero-banner.service";
import { HeroCarousel } from "@/components/customer/HeroCarousel";
import { HomeHeroFallback } from "@/components/customer/HomeHeroFallback";

export async function HomeHeroSection() {
  let banners: Awaited<ReturnType<typeof getActiveHeroBanners>> = [];
  try {
    banners = await getActiveHeroBanners();
  } catch {
    banners = [];
  }

  if (banners.length === 0) {
    return <HomeHeroFallback />;
  }

  return <HeroCarousel banners={banners} />;
}