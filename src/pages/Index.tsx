import Layout from '@/components/layout/Layout';
import HeroMedia from '@/components/sections/HeroMedia';
import TrustStrip from '@/components/sections/TrustStrip';
import ServicesPreview from '@/components/sections/ServicesPreview';
import WorksCarousel from '@/components/sections/WorksCarousel';
import ListingsPreview from '@/components/sections/ListingsPreview';
import ArticlesPreview from '@/components/sections/ArticlesPreview';
import CTASection from '@/components/sections/CTASection';
import SocialProof from '@/components/sections/SocialProof';

const Index = () => {
  return (
    <Layout>
      <HeroMedia />
      <TrustStrip />
      <SocialProof />
      <ServicesPreview />
      <WorksCarousel />
      <ArticlesPreview />
      <ListingsPreview />
      <CTASection />
    </Layout>
  );
};

export default Index;
