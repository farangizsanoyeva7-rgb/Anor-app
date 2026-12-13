import { useEffect, useMemo, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import {
  CategoryId,
  LEARNING_CENTERS,
  LearningCenter,
  RegionId,
}from './data/anorData';
import { auth, checkIsAdmin } from './firebase';
import {
  CenterSubmission,
  subscribeAllCentersForAdmin,
  subscribeApprovedCenters,
} from './services/centersService';
import { Header, PageRoute } from './components/Header';
import { Footer } from './components/Footer';
import { CenterDetailModal } from './components/CenterDetailModal';
import { HomePage } from './pages/HomePage';
import { CentersPage, DirectoryFilters } from './pages/CentersPage';
import { ContactPage } from './pages/ContactPage';
import { AddCenterPage } from './pages/AddCenterPage';
import { AdminPage } from './pages/AdminPage';
import { UzbekistanMapSection } from './components/UzbekistanMapSection';

const INITIAL_FILTERS: DirectoryFilters = {
  query: '',
  category: 'all',
  region: 'all',
  district: 'all',
  format: 'all',
  ageBracket: 'all',
};

function getInitialRoute(): PageRoute {
  if (typeof window !== 'undefined' && window.location.hash === '#admin') {
    return 'admin';
  }
  return 'home';
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageRoute>(getInitialRoute);
  const [directoryFilters, setDirectoryFilters] =
    useState<DirectoryFilters>(INITIAL_FILTERS);
  const [selectedCenter, setSelectedCenter] = useState<LearningCenter | null>(
    null
  );

  // Firebase Auth & Centers State
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [approvedCenters, setApprovedCenters] = useState<LearningCenter[]>([]);
  const [adminSubmissions, setAdminSubmissions] = useState<CenterSubmission[]>(
    []
  );

  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#admin') {
        setCurrentPage('admin');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      const adminStatus = await checkIsAdmin(nextUser);
      setIsAdmin(adminStatus);
      setAuthReady(true);
    });
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    const unsubCenters = subscribeApprovedCenters(
      (centersFromDb) => {
        setApprovedCenters(centersFromDb);
      },
      (err) => {
        console.error('Approved centers subscription error:', err);
      }
    );
    return () => unsubCenters();
  }, []);

  useEffect(() => {
    if (!authReady || !user || !isAdmin) {
      setAdminSubmissions([]);
      return;
    }
    const unsubAdmin = subscribeAllCentersForAdmin(
      setAdminSubmissions,
      (err) => {
        console.error('Admin centers subscription error:', err);
      }
    );
    return () => unsubAdmin();
  }, [authReady, user, isAdmin]);

  const allPublishedCenters = useMemo(() => {
    return [...approvedCenters, ...LEARNING_CENTERS];
  }, [approvedCenters]);

  const handleNavigate = (page: PageRoute) => {
    setCurrentPage(page);
    if (page === 'admin') {
      if (window.location.hash !== '#admin') {
        window.history.replaceState(null, '', '#admin');
      }
    } else if (window.location.hash === '#admin') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExploreWithFilters = (partial: {
    query?: string;
    category?: CategoryId | 'all';
    region?: RegionId | 'all';
    district?: string | 'all';
  }) => {
    setDirectoryFilters({
      query: partial.query ?? '',
      category: partial.category ?? 'all',
      region: partial.region ?? 'all',
      district: partial.district ?? 'all',
      format: 'all',
      ageBracket: 'all',
    });
    setCurrentPage('centers');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F8] text-[#1E1315]">
      <Header
        currentPage={currentPage}
        isAdmin={isAdmin}
        onNavigate={handleNavigate}
      />

      <main className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            centers={allPublishedCenters}
            onNavigate={handleNavigate}
            onExploreWithFilters={handleExploreWithFilters}
            onSelectCenter={setSelectedCenter}
          />
        )}

        {currentPage === 'centers' && (
          <CentersPage
            centers={allPublishedCenters}
            filters={directoryFilters}
            onChangeFilters={setDirectoryFilters}
            onSelectCenter={setSelectedCenter}
          />
        )}

        {currentPage === 'map' && (
          <div>
            <section className="bg-white border-b border-[#E7DCDD] py-10 sm:py-12">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <p className="text-sm font-semibold text-[#A91D3A] mb-2">
                  Hududiy ko'rinish
                </p>
                <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#1E1315] tracking-tight">
                  O'zbekiston ta'lim xaritasi
                </h1>
              </div>
            </section>
            <UzbekistanMapSection
              hideHeading
              centers={allPublishedCenters}
              onSelectRegionInDirectory={(regionId) =>
                handleExploreWithFilters({ region: regionId })
              }
              onSelectCenter={setSelectedCenter}
            />
          </div>
        )}

        {currentPage === 'cabinet' && (
          <AddCenterPage
            user={user}
            authReady={authReady}
            isAdmin={isAdmin}
            adminSubmissions={adminSubmissions}
            initialTab="cabinet"
          />
        )}

        {currentPage === 'add-center' && (
          <AddCenterPage
            user={user}
            authReady={authReady}
            isAdmin={isAdmin}
            adminSubmissions={adminSubmissions}
            initialTab="submit"
          />
        )}

        {currentPage === 'admin' && (
          <AdminPage
            user={user}
            authReady={authReady}
            isAdmin={isAdmin}
            submissions={adminSubmissions}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'contact' && (
          <ContactPage onOpenAddCenter={() => handleNavigate('add-center')} />
        )}
      </main>

      <Footer
        onNavigate={handleNavigate}
        onSelectCategory={(categoryId) =>
          handleExploreWithFilters({ category: categoryId })
        }
      />

      <CenterDetailModal
        center={selectedCenter}
        onClose={() => setSelectedCenter(null)}
      />
    </div>
  );
}
