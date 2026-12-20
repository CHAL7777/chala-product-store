import Hero from '../components/home/Hero';
import Marquee from '../components/home/Marquee';
import CollectionShowcase from '../components/home/CollectionShowcase';
import CategoryTriptych from '../components/home/CategoryTriptych';
import CampaignFeature from '../components/home/CampaignFeature';
import LimitedDrop from '../components/home/LimitedDrop';
import BrandStory from '../components/home/BrandStory';
import Testimonials from '../components/home/Testimonials';
import LifestyleGallery from '../components/home/LifestyleGallery';
import NewsletterSection from '../components/home/NewsletterSection';
import useDocumentTitle from '../hooks/useDocumentTitle';

const HomePage = () => {
  useDocumentTitle(null);

  return (
    <>
      <Hero />
      <Marquee />
      <CollectionShowcase />
      <CategoryTriptych />
      <CampaignFeature />
      <LimitedDrop />
      <BrandStory />
      <Testimonials />
      <LifestyleGallery />
      <NewsletterSection />
    </>
  );
};

export default HomePage;
