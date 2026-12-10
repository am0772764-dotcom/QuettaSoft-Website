import { useEffect, useState } from 'react';
import {
  fetchPublicSiteSettings,
  fetchPublishedCourses,
  fetchPublishedFaqs,
  fetchPublishedPortfolio,
  fetchPublishedPricingPlans,
  fetchPublishedServices,
  fetchPublishedTestimonials,
  fetchPublishedUpdates,
} from '../lib/firestoreContent';
import {
  BRAND_INFO,
  COURSES,
  FAQS,
  PORTFOLIO_PROJECTS,
  PRICING_PLANS,
  SERVICES,
  TESTIMONIALS,
  UPDATES,
} from '../data/siteContent';
import type {
  CourseItem,
  FaqItem,
  PortfolioProject,
  PricingPlan,
  ServiceItem,
  TestimonialItem,
  UpdatePost,
} from '../types/content';

export function usePublicServices() {
  const [services, setServices] = useState<ServiceItem[]>(SERVICES);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fromFirestore, setFromFirestore] = useState(false);

  useEffect(() => {
    let active = true;
    fetchPublishedServices()
      .then((res) => {
        if (!active) return;
        setServices(res.items);
        setFromFirestore(res.fromFirestore);
      })
      .catch(() => {
        if (!active) return;
        setError(
          'Could not refresh live services from Firestore; showing default catalogue.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { services, loading, error, fromFirestore };
}

export function usePublicCourses() {
  const [courses, setCourses] = useState<CourseItem[]>(COURSES);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fromFirestore, setFromFirestore] = useState(false);

  useEffect(() => {
    let active = true;
    fetchPublishedCourses()
      .then((res) => {
        if (!active) return;
        setCourses(res.items);
        setFromFirestore(res.fromFirestore);
      })
      .catch(() => {
        if (!active) return;
        setError(
          'Could not refresh live courses from Firestore; showing default catalogue.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { courses, loading, error, fromFirestore };
}

export function usePublicPortfolio() {
  const [projects, setProjects] =
    useState<PortfolioProject[]>(PORTFOLIO_PROJECTS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fromFirestore, setFromFirestore] = useState(false);

  useEffect(() => {
    let active = true;
    fetchPublishedPortfolio()
      .then((res) => {
        if (!active) return;
        setProjects(res.items);
        setFromFirestore(res.fromFirestore);
      })
      .catch(() => {
        if (!active) return;
        setError(
          'Could not refresh live portfolio from Firestore; showing default entries.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { projects, loading, error, fromFirestore };
}

export function usePublicPricingPlans() {
  const [plans, setPlans] = useState<PricingPlan[]>(PRICING_PLANS);
  const [loading, setLoading] = useState(true);
  const [fromFirestore, setFromFirestore] = useState(false);

  useEffect(() => {
    let active = true;
    fetchPublishedPricingPlans()
      .then((res) => {
        if (!active) return;
        setPlans(res.items);
        setFromFirestore(res.fromFirestore);
      })
      .catch(() => {
        // Fallback smoothly to PRICING_PLANS
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { plans, loading, fromFirestore };
}

export function usePublicTestimonials() {
  const [testimonials, setTestimonials] =
    useState<TestimonialItem[]>(TESTIMONIALS);
  const [loading, setLoading] = useState(true);
  const [fromFirestore, setFromFirestore] = useState(false);

  useEffect(() => {
    let active = true;
    fetchPublishedTestimonials()
      .then((res) => {
        if (!active) return;
        setTestimonials(res.items);
        setFromFirestore(res.fromFirestore);
      })
      .catch(() => {
        // Fallback smoothly to TESTIMONIALS
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { testimonials, loading, fromFirestore };
}

export function usePublicFaqs() {
  const [faqs, setFaqs] = useState<FaqItem[]>(FAQS);
  const [loading, setLoading] = useState(true);
  const [fromFirestore, setFromFirestore] = useState(false);

  useEffect(() => {
    let active = true;
    fetchPublishedFaqs()
      .then((res) => {
        if (!active) return;
        setFaqs(res.items);
        setFromFirestore(res.fromFirestore);
      })
      .catch(() => {
        // Fallback smoothly to FAQS
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { faqs, loading, fromFirestore };
}

export function usePublicUpdates() {
  const [updates, setUpdates] = useState<UpdatePost[]>(UPDATES);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fromFirestore, setFromFirestore] = useState(false);

  useEffect(() => {
    let active = true;
    fetchPublishedUpdates()
      .then((res) => {
        if (!active) return;
        setUpdates(res.items);
        setFromFirestore(res.fromFirestore);
      })
      .catch(() => {
        if (!active) return;
        setError(
          'Could not refresh live announcements from Firestore; showing default notices.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { updates, loading, error, fromFirestore };
}

export function usePublicSiteSettings() {
  const [settings, setSettings] = useState({
    tagline: BRAND_INFO.tagline as string,
    phoneDisplay: BRAND_INFO.phoneDisplay as string,
    phoneLocal: BRAND_INFO.phoneLocal as string,
    phoneHref: BRAND_INFO.phoneHref as string,
    whatsappHref: BRAND_INFO.whatsappHref as string,
    location: BRAND_INFO.location as string,
    email: BRAND_INFO.email as string,
    officeTimings: BRAND_INFO.officeTimings as string,
    heroBadge: BRAND_INFO.heroBadge as string,
    heroHeadline: BRAND_INFO.heroHeadline as string,
    heroSubtext: BRAND_INFO.heroSubtext as string,
    statsProjects: BRAND_INFO.statsProjects as string,
    statsClients: BRAND_INFO.statsClients as string,
    statsYears: BRAND_INFO.statsYears as string,
    statsSupport: BRAND_INFO.statsSupport as string,
    facebookUrl: BRAND_INFO.facebookUrl as string,
    instagramUrl: BRAND_INFO.instagramUrl as string,
    linkedinUrl: BRAND_INFO.linkedinUrl as string,
  });

  useEffect(() => {
    let active = true;
    fetchPublicSiteSettings()
      .then((doc) => {
        if (!active || !doc) return;
        const cleanDigits = doc.phoneDisplay.replace(/[^\d+]/g, '');
        const localDigits = cleanDigits.startsWith('+92')
          ? `0${cleanDigits.slice(3)}`
          : BRAND_INFO.phoneLocal;
        setSettings({
          tagline: doc.tagline || BRAND_INFO.tagline,
          phoneDisplay: doc.phoneDisplay || BRAND_INFO.phoneDisplay,
          phoneLocal: localDigits,
          phoneHref: cleanDigits ? `tel:${cleanDigits}` : BRAND_INFO.phoneHref,
          whatsappHref: doc.whatsappHref || BRAND_INFO.whatsappHref,
          location: doc.location || BRAND_INFO.location,
          email: doc.email || BRAND_INFO.email,
          officeTimings: doc.officeTimings || BRAND_INFO.officeTimings,
          heroBadge: doc.heroBadge || BRAND_INFO.heroBadge,
          heroHeadline: doc.heroHeadline || BRAND_INFO.heroHeadline,
          heroSubtext: doc.heroSubtext || BRAND_INFO.heroSubtext,
          statsProjects: doc.statsProjects || BRAND_INFO.statsProjects,
          statsClients: doc.statsClients || BRAND_INFO.statsClients,
          statsYears: doc.statsYears || BRAND_INFO.statsYears,
          statsSupport: doc.statsSupport || BRAND_INFO.statsSupport,
          facebookUrl: doc.facebookUrl ?? BRAND_INFO.facebookUrl,
          instagramUrl: doc.instagramUrl ?? BRAND_INFO.instagramUrl,
          linkedinUrl: doc.linkedinUrl ?? BRAND_INFO.linkedinUrl,
        });
      })
      .catch(() => {
        // Fallback smoothly to BRAND_INFO defaults
      });
    return () => {
      active = false;
    };
  }, []);

  return settings;
}
