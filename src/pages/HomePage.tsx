import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { usePageMeta } from '../hooks/usePageMeta';
import { AgencyHero } from '../components/agency/AgencyHero';
import { TrustedMarqueeSection } from '../components/agency/TrustedMarqueeSection';
import { ServicesSection } from '../components/agency/ServicesSection';
import { WhyChooseUsSection } from '../components/agency/WhyChooseUsSection';
import { PortfolioSection } from '../components/agency/PortfolioSection';
import { ProcessSection } from '../components/agency/ProcessSection';
import { TestimonialsSection } from '../components/agency/TestimonialsSection';
import { PricingSection } from '../components/agency/PricingSection';
import { FaqSection } from '../components/agency/FaqSection';
import { QuoteContactSection } from '../components/agency/QuoteContactSection';

export function HomePage() {
  usePageMeta({
    title: 'QuettaSoft — Fresh Ideas. Powerful Software. Built in Quetta.',
    description:
      'QuettaSoft is a new startup from Quetta building beautiful websites, mobile apps & software for local businesses at honest prices.',
  });

  const [selectedInterest, setSelectedInterest] = useState('');
  const [selectedBudget, setSelectedBudget] = useState('');
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const id = hash.replace('#', '');
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [hash]);

  const scrollToId = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleQuoteSelection = (interest: string, budget?: string) => {
    setSelectedInterest(interest);
    if (budget) {
      setSelectedBudget(budget);
    }
    scrollToId('contact');
  };

  return (
    <div className="bg-white dark:bg-[#06101F]">
      <AgencyHero
        onStartProject={() => scrollToId('contact')}
        onViewWork={() => scrollToId('work')}
      />
      <TrustedMarqueeSection />
      <ServicesSection
        onRequestServiceQuote={(serviceTitle) => handleQuoteSelection(serviceTitle)}
      />
      <WhyChooseUsSection />
      <PortfolioSection
        onStartSimilarProject={(projectTitle) => handleQuoteSelection(projectTitle)}
      />
      <ProcessSection />
      <PricingSection
        onSelectPlan={({ interest, budget }) => handleQuoteSelection(interest, budget)}
      />
      <TestimonialsSection />
      <FaqSection />
      <QuoteContactSection
        preselectedInterest={selectedInterest}
        preselectedBudget={selectedBudget}
      />
    </div>
  );
}
