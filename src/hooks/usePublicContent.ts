import { useEffect, useState } from 'react';
import {
  fetchPublicSiteSettings,
  fetchPublishedCourses,
  fetchPublishedPortfolio,
  fetchPublishedServices,
  fetchPublishedUpdates,
} from '../lib/firestoreContent';
import {
  BRAND_INFO,
  COURSES,
  PORTFOLIO_PROJECTS,
  SERVICES,
  UPDATES,
} from '../data/siteContent';
import type {
  CourseItem,
  PortfolioProject,
  ServiceItem,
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
