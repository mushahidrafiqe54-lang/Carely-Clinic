import { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { Layout } from './components/Layout';
import { IntroSplash } from './components/IntroSplash';
import { HomePage } from './pages/HomePage';
import { AboutDoctorPage } from './pages/AboutDoctorPage';
import { ServicesPage } from './pages/ServicesPage';
import { MedicinesPage } from './pages/MedicinesPage';
import { VideosPage } from './pages/VideosPage';
import { AppointmentPage } from './pages/AppointmentPage';
import { ClinicPage } from './pages/ClinicPage';
import { ReviewsPage } from './pages/ReviewsPage';
import { BlogPage } from './pages/BlogPage';
import { AskAIPage } from './pages/AskAIPage';
import { ContactPage } from './pages/ContactPage';
import { LoginPage } from './pages/LoginPage';
import { AdminPage } from './pages/AdminPage';
import { ClinicDataProvider, useClinicData } from './context/ClinicDataContext';
import { ClinicAIProvider } from './context/ClinicAIContext';
import { supabase } from './lib/supabase/client';
import type { PageId } from './types';

const VALID_PAGES: PageId[] = [
  'home',
  'about',
  'services',
  'medicines',
  'videos',
  'appointments',
  'clinic',
  'reviews',
  'blog',
  'contact',
  'login',
  'admin',
];

function getInitialPage(): PageId {
  const search = window.location.search;
  const rawHash = window.location.hash;
  if (
    search.includes('code=') ||
    rawHash.includes('access_token=') ||
    rawHash.includes('type=signup') ||
    rawHash.includes('type=recovery') ||
    rawHash.includes('error_description=')
  ) {
    return 'login';
  }
  const hash = rawHash.replace(/^#\/?/, '').toLowerCase() as PageId;
  return VALID_PAGES.includes(hash) ? hash : 'home';
}

function AppContent() {
  const [activePage, setActivePage] = useState<PageId>(getInitialPage);
  const [showIntro, setShowIntro] = useState(() => {
    const initial = getInitialPage();
    return initial !== 'admin' && initial !== 'login';
  });
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [preselectedDoctorId, setPreselectedDoctorId] = useState<string | undefined>();
  const [preselectedServiceId, setPreselectedServiceId] = useState<string | undefined>();
  const [launchService, setLaunchService] = useState<{
    serviceId: string;
    nonce: number;
  } | null>(null);

  const {
    appointments,
    reviews,
    bookAppointment,
    deleteAppointment,
    addReview,
    recordPatientLogin,
  } = useClinicData();

  useEffect(() => {
    const handleHashChange = () => {
      const next = getInitialPage();
      setActivePage(next);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    if (!supabase) return;
    let active = true;

    const syncUserRecord = (user: User | null) => {
      if (!user?.email) return;
      recordPatientLogin({
        id: user.id,
        email: user.email,
        fullName:
          typeof user.user_metadata?.full_name === 'string'
            ? user.user_metadata.full_name
            : undefined,
        phone:
          typeof user.user_metadata?.phone === 'string'
            ? user.user_metadata.phone
            : undefined,
        status: 'Signed In',
        incrementCount: false,
      });
    };

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (active) {
          const user = data.session?.user ?? null;
          setAuthUser(user);
          syncUserRecord(user);
        }
      })
      .catch(() => {
        // ignore transient network check failures on startup
      });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) {
        const user = session?.user ?? null;
        setAuthUser(user);
        syncUserRecord(user);
      }
    });

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, [recordPatientLogin]);

  const handleNavigate = (
    page: PageId,
    options?: { doctorId?: string; serviceId?: string }
  ) => {
    if (options?.doctorId) {
      setPreselectedDoctorId(options.doctorId);
    }
    if (options?.serviceId) {
      setPreselectedServiceId(options.serviceId);
      if (page === 'services') {
        setLaunchService({ serviceId: options.serviceId, nonce: Date.now() });
      }
    } else if (page === 'services') {
      setLaunchService(null);
    }
    setActivePage(page);
    if (page === 'home') {
      window.history.replaceState(null, '', window.location.pathname);
    } else {
      window.location.hash = `#/${page}`;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (activePage === 'admin') {
    return <AdminPage onNavigate={handleNavigate} />;
  }

  if (activePage === 'login') {
    return (
      <LoginPage
        user={authUser}
        onUserChange={setAuthUser}
        onNavigate={handleNavigate}
      />
    );
  }

  return (
    <>
      {showIntro && <IntroSplash onFinish={() => setShowIntro(false)} />}
      <Layout activePage={activePage} authUser={authUser} onNavigate={handleNavigate}>
        {activePage === 'home' && (
          <HomePage reviews={reviews.filter((r) => !r.hidden)} onNavigate={handleNavigate} />
        )}
        {activePage === 'about' && <AboutDoctorPage onNavigate={handleNavigate} />}
        {activePage === 'services' && (
          <ServicesPage onNavigate={handleNavigate} launchService={launchService} />
        )}
        {activePage === 'medicines' && <MedicinesPage onNavigate={handleNavigate} />}
        {activePage === 'videos' && <VideosPage onNavigate={handleNavigate} />}
        {activePage === 'appointments' && (
          <AppointmentPage
            preselectedDoctorId={preselectedDoctorId}
            preselectedServiceId={preselectedServiceId}
            appointments={appointments}
            onBookAppointment={bookAppointment}
            onCancelAppointment={deleteAppointment}
          />
        )}
        {activePage === 'clinic' && <ClinicPage onNavigate={handleNavigate} />}
        {activePage === 'reviews' && (
          <ReviewsPage reviews={reviews.filter((r) => !r.hidden)} onAddReview={addReview} />
        )}
        {activePage === 'blog' && <BlogPage onNavigate={handleNavigate} />}
        {activePage === 'ai' && <AskAIPage onNavigate={handleNavigate} />}
        {activePage === 'contact' && <ContactPage />}
      </Layout>
    </>
  );
}

export default function App() {
  return (
    <ClinicDataProvider>
      <ClinicAIProvider>
        <AppContent />
      </ClinicAIProvider>
    </ClinicDataProvider>
  );
}
