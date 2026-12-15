import { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { StatsRibbon } from './components/StatsRibbon';
import { AboutSection } from './components/AboutSection';
import { InitiativesSpotlight } from './components/InitiativesSpotlight';
import { ProjectsPage } from './components/ProjectsPage';
import { EventsPage } from './components/EventsPage';
import { PillarsPage } from './components/PillarsPage';
import { ActivityPage } from './components/ActivityPage';
import { AchievementsPage } from './components/AchievementsPage';
import { StoriesSection } from './components/StoriesSection';
import { VideoShowcase } from './components/VideoShowcase';
import { MonthlyEventsCarousel } from './components/MonthlyEventsCarousel';
import { GallerySection } from './components/GallerySection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { JoinModal } from './components/JoinModal';
import { DonateModal } from './components/DonateModal';
import { ProjectRegisterModal } from './components/ProjectRegisterModal';
import { AdminPortal } from './components/AdminPortal';
import {
  fetchBootstrapData,
  readCachedBootstrap,
  fetchClubStats,
  fetchClubProjects,
  fetchClubEvents,
  DEFAULT_SITE_CONTENT,
} from './services/api';
import type {
  ClubStats,
  ProjectItem,
  ClubEvent,
  StoryItem,
  LeadershipPillar,
  ActivityItem,
  AchievementItem,
  MonthlyEventItem,
  GalleryItem,
  VideoItem,
  SiteContent,
} from './services/api';
import './App.css';

type AppView = 'home' | 'projects' | 'events' | 'pillars' | 'activity' | 'achievements' | 'admin';

function App() {
  const initialCache = readCachedBootstrap();

  const [stats, setStats] = useState<ClubStats>(() => initialCache?.stats || {
    livesImpacted: 0,
    activeVolunteers: 0,
    projectsCompleted: 0,
    treesPlanted: 0,
    mealsServed: 0,
    medicalCamps: 0,
    citiesCovered: 0,
    satisfactionRate: 0,
  });

  const [projects, setProjects] = useState<ProjectItem[]>(() => Array.isArray(initialCache?.projects) ? initialCache.projects : []);
  const [events, setEvents] = useState<ClubEvent[]>(() => Array.isArray(initialCache?.events) ? initialCache.events : []);
  const [stories, setStories] = useState<StoryItem[]>(() => Array.isArray(initialCache?.stories) ? initialCache.stories : []);
  const [leadershipPillars, setLeadershipPillars] = useState<LeadershipPillar[]>(() => Array.isArray(initialCache?.pillars) ? initialCache.pillars : []);
  const [activities, setActivities] = useState<ActivityItem[]>(() => Array.isArray(initialCache?.activities) ? initialCache.activities : []);
  const [achievements, setAchievements] = useState<AchievementItem[]>(() => Array.isArray(initialCache?.achievements) ? initialCache.achievements : []);
  const [monthlyEvents, setMonthlyEvents] = useState<MonthlyEventItem[]>(() => Array.isArray(initialCache?.monthlyEvents) ? initialCache.monthlyEvents : []);
  const [gallery, setGallery] = useState<GalleryItem[]>(() => Array.isArray(initialCache?.gallery) ? initialCache.gallery : []);
  const [videos, setVideos] = useState<VideoItem[]>(() => Array.isArray(initialCache?.videos) ? initialCache.videos : []);
  const [siteContent, setSiteContent] = useState<SiteContent>(() => initialCache?.siteContent ? { ...DEFAULT_SITE_CONTENT, ...initialCache.siteContent } : DEFAULT_SITE_CONTENT);
  const [isSyncingStats, setIsSyncingStats] = useState(false);

  // Multi-page routing state (home, projects, events, admin)
  const [currentView, setCurrentView] = useState<AppView>(() => {
    const path = window.location.pathname;
    const hash = window.location.hash;
    if (path.startsWith('/admin') || hash === '#admin') return 'admin';
    if (path.startsWith('/projects') || hash === '#projects') return 'projects';
    if (path.startsWith('/events') || hash === '#events') return 'events';
    if (path.startsWith('/pillars') || hash === '#pillars') return 'pillars';
    if (path.startsWith('/activity') || hash === '#activity') return 'activity';
    if (path.startsWith('/achievements') || hash === '#achievements') return 'achievements';
    return 'home';
  });

  // Modal States for Public Website
  const [isJoinOpen, setIsJoinOpen] = useState(false);
  const [defaultJoinRole, setDefaultJoinRole] = useState('Volunteer');
  const [isDonateOpen, setIsDonateOpen] = useState(false);
  const [defaultDonateCause, setDefaultDonateCause] = useState('Child Education & Vidhya Connect');
  const [registerProject, setRegisterProject] = useState<ProjectItem | null>(null);

  // Listen to browser URL changes
  useEffect(() => {
    const handleRouteCheck = () => {
      const path = window.location.pathname;
      const hash = window.location.hash;
      if (path.startsWith('/admin') || hash === '#admin') {
        setCurrentView('admin');
      } else if (path.startsWith('/projects') || hash === '#projects') {
        setCurrentView('projects');
      } else if (path.startsWith('/events') || hash === '#events') {
        setCurrentView('events');
      } else if (path.startsWith('/pillars') || hash === '#pillars') {
        setCurrentView('pillars');
      } else if (path.startsWith('/activity') || hash === '#activity') {
        setCurrentView('activity');
      } else if (path.startsWith('/achievements') || hash === '#achievements') {
        setCurrentView('achievements');
      } else {
        setCurrentView('home');
      }
    };

    window.addEventListener('popstate', handleRouteCheck);
    window.addEventListener('hashchange', handleRouteCheck);
    return () => {
      window.removeEventListener('popstate', handleRouteCheck);
      window.removeEventListener('hashchange', handleRouteCheck);
    };
  }, []);

  // Load initial backend data in a single bootstrap request (with quick auto-retry while server boots)
  useEffect(() => {
    let cancelled = false;
    let retryTimer: number | undefined;
    let attempt = 0;

    const syncBootstrap = async () => {
      const ok = await loadAllData();
      if (!ok && !cancelled && attempt < 15) {
        attempt++;
        retryTimer = window.setTimeout(syncBootstrap, 350);
      }
    };

    syncBootstrap();
    return () => {
      cancelled = true;
      if (retryTimer) window.clearTimeout(retryTimer);
    };
  }, []);

  // Global Scroll Progress Indicator & IntersectionObserver Reveal Engine
  useEffect(() => {
    if (currentView === 'admin') {
      document.documentElement.style.setProperty('--scroll-progress', '0');
      return;
    }

    let rafId = 0;
    const updateProgress = () => {
      rafId = 0;
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      document.documentElement.style.setProperty('--scroll-progress', progress.toFixed(4));
    };

    const handleScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    const revealSelector = [
      '.stat-card',
      '.spotlight-card',
      '.story-card',
      '.gallery-item',
      '.achievement-card',
      '.pillar-leader-card',
      '.activity-routine-card',
      '.contact-info-card',
      '.contact-form-card',
      '.page-bottom-cta-card',
      '.about-story-content',
      '.about-story-visual',
      '.cinema-main-stage',
      '.cinema-side-reel',
      '.project-card',
      '.event-card',
      '.events-featured-card',
      '.event-bento-card',
    ].join(', ');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    const registerTargets = () => {
      const nodes = document.querySelectorAll<HTMLElement>(revealSelector);
      const viewportH = window.innerHeight || 900;
      nodes.forEach((el, index) => {
        if (!el.classList.contains('rce-reveal')) {
          el.classList.add('rce-reveal');
          el.style.setProperty('--reveal-delay', `${(index % 4) * 35}ms`);
          const rect = el.getBoundingClientRect();
          if (rect.top < viewportH * 1.15) {
            el.classList.add('is-visible');
          } else {
            observer.observe(el);
          }
        }
      });
    };

    registerTargets();
    const mutationObserver = new MutationObserver(() => {
      registerTargets();
      handleScroll();
    });

    const mainEl = document.querySelector('main');
    if (mainEl) {
      mutationObserver.observe(mainEl, { childList: true, subtree: true });
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      observer.disconnect();
      mutationObserver.disconnect();
    };
  }, [currentView]);

  const loadAllData = async (): Promise<boolean> => {
    setIsSyncingStats(true);
    try {
      const { ok, data } = await fetchBootstrapData();
      if (ok && data) {
        setStats(data.stats);
        setProjects(data.projects);
        setEvents(data.events);
        setStories(data.stories);
        setLeadershipPillars(data.pillars);
        setActivities(data.activities);
        setAchievements(data.achievements);
        setMonthlyEvents(data.monthlyEvents);
        setGallery(data.gallery);
        setVideos(data.videos);
        setSiteContent(data.siteContent);
        return true;
      }
      return false;
    } catch (err) {
      console.warn('Error loading club data from backend:', err);
      return false;
    } finally {
      setIsSyncingStats(false);
    }
  };

  const handleRefreshStats = async () => {
    setIsSyncingStats(true);
    try {
      const [updatedStats, updatedProjects, updatedEvents] = await Promise.all([
        fetchClubStats(),
        fetchClubProjects(),
        fetchClubEvents(),
      ]);
      setStats(updatedStats);
      if (updatedProjects?.length) setProjects(updatedProjects);
      if (updatedEvents?.length) setEvents(updatedEvents);
    } finally {
      setIsSyncingStats(false);
    }
  };

  const handleOpenJoin = (role = 'Volunteer') => {
    setDefaultJoinRole(role);
    setIsJoinOpen(true);
  };

  const handleOpenDonate = (cause = 'Child Education & Vidhya Connect') => {
    setDefaultDonateCause(cause);
    setIsDonateOpen(true);
  };

  const handleNavigate = (view: 'home' | 'projects' | 'events' | 'pillars' | 'activity' | 'achievements', sectionId?: string) => {
    if (view === 'projects') {
      window.location.hash = '#projects';
      setCurrentView('projects');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (view === 'events') {
      window.location.hash = '#events';
      setCurrentView('events');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (view === 'pillars') {
      window.location.hash = '#pillars';
      setCurrentView('pillars');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (view === 'activity') {
      window.location.hash = '#activity';
      setCurrentView('activity');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (view === 'achievements') {
      window.location.hash = '#achievements';
      setCurrentView('achievements');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setCurrentView('home');
      if (sectionId) {
        window.location.hash = sectionId;
        setTimeout(() => {
          const el = document.querySelector(sectionId);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 80);
      } else {
        window.location.hash = '';
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const handleBackToWebsite = () => {
    window.location.hash = '';
    setCurrentView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollProgressBar = (
    <div className="rce-scroll-progress" aria-hidden="true">
      <div className="rce-scroll-progress-bar" />
    </div>
  );

  // ==============================================================
  // 1. STANDALONE ADMIN PORTAL VIEW
  // ==============================================================
  if (currentView === 'admin') {
    return (
      <AdminPortal
        onBackToWebsite={handleBackToWebsite}
        onDataUpdated={loadAllData}
      />
    );
  }

  // ==============================================================
  // 2. DEDICATED PROJECTS PAGE VIEW (SEPARATE PAGE)
  // ==============================================================
  if (currentView === 'projects') {
    return (
      <div className="rce-app-root">
        {scrollProgressBar}
        <Navbar
          brand={siteContent.brand}
          currentView={currentView}
          onNavigate={handleNavigate}
          onOpenJoin={handleOpenJoin}
          onOpenDonate={handleOpenDonate}
        />
        <main>
          <ProjectsPage
            projects={projects}
            onOpenDonate={handleOpenDonate}
            onOpenJoin={handleOpenJoin}
            onOpenRegister={(proj) => setRegisterProject(proj)}
            onBackToHome={() => handleNavigate('home')}
          />
        </main>
        <Footer
          brand={siteContent.brand}
          projects={projects}
        />
        <JoinModal
          isOpen={isJoinOpen}
          onClose={() => setIsJoinOpen(false)}
          defaultRole={defaultJoinRole}
          projects={projects}
          onSuccessRegistered={handleRefreshStats}
        />
        <DonateModal
          isOpen={isDonateOpen}
          onClose={() => setIsDonateOpen(false)}
          defaultCause={defaultDonateCause}
          projects={projects}
          brand={siteContent.brand}
          contact={siteContent.contact}
          onSuccessDonated={handleRefreshStats}
        />
        <ProjectRegisterModal
          project={registerProject}
          onClose={() => setRegisterProject(null)}
          onSuccessRegistered={handleRefreshStats}
        />
      </div>
    );
  }

  // ==============================================================
  // 3. DEDICATED EVENTS PAGE VIEW (SEPARATE PAGE WITH ALL 14+ DRIVES)
  // ==============================================================
  if (currentView === 'events') {
    return (
      <div className="rce-app-root">
        {scrollProgressBar}
        <Navbar
          brand={siteContent.brand}
          currentView={currentView}
          onNavigate={handleNavigate}
          onOpenJoin={handleOpenJoin}
          onOpenDonate={handleOpenDonate}
        />
        <main>
          <EventsPage
            events={events}
            onOpenJoin={(role?: string) => handleOpenJoin(role)}
            onBackToHome={() => handleNavigate('home')}
          />
        </main>
        <Footer
          brand={siteContent.brand}
          projects={projects}
        />
        <JoinModal
          isOpen={isJoinOpen}
          onClose={() => setIsJoinOpen(false)}
          defaultRole={defaultJoinRole}
          projects={projects}
          onSuccessRegistered={handleRefreshStats}
        />
        <DonateModal
          isOpen={isDonateOpen}
          onClose={() => setIsDonateOpen(false)}
          defaultCause={defaultDonateCause}
          projects={projects}
          brand={siteContent.brand}
          contact={siteContent.contact}
          onSuccessDonated={handleRefreshStats}
        />
      </div>
    );
  }

  // ==============================================================
  // 3B. DEDICATED PILLARS & LEADERSHIP PAGE VIEW
  // ==============================================================
  if (currentView === 'pillars') {
    return (
      <div className="rce-app-root">
        {scrollProgressBar}
        <Navbar
          brand={siteContent.brand}
          currentView={currentView}
          onNavigate={handleNavigate}
          onOpenJoin={handleOpenJoin}
          onOpenDonate={handleOpenDonate}
        />
        <main>
          <PillarsPage
            pillars={leadershipPillars}
            onOpenJoin={(role?: string) => handleOpenJoin(role)}
            onBackToHome={() => handleNavigate('home')}
          />
        </main>
        <Footer
          brand={siteContent.brand}
          projects={projects}
        />
        <JoinModal
          isOpen={isJoinOpen}
          onClose={() => setIsJoinOpen(false)}
          defaultRole={defaultJoinRole}
          projects={projects}
          onSuccessRegistered={handleRefreshStats}
        />
        <DonateModal
          isOpen={isDonateOpen}
          onClose={() => setIsDonateOpen(false)}
          defaultCause={defaultDonateCause}
          projects={projects}
          brand={siteContent.brand}
          contact={siteContent.contact}
          onSuccessDonated={handleRefreshStats}
        />
      </div>
    );
  }

  // ==============================================================
  // 3C. DEDICATED DAILY ACTIVITY & ROUTINE PAGE VIEW
  // ==============================================================
  if (currentView === 'activity') {
    return (
      <div className="rce-app-root">
        {scrollProgressBar}
        <Navbar
          brand={siteContent.brand}
          currentView={currentView}
          onNavigate={handleNavigate}
          onOpenJoin={handleOpenJoin}
          onOpenDonate={handleOpenDonate}
        />
        <main>
          <ActivityPage
            activities={activities}
            onBackToHome={() => handleNavigate('home')}
          />
        </main>
        <Footer
          brand={siteContent.brand}
          projects={projects}
        />
        <JoinModal
          isOpen={isJoinOpen}
          onClose={() => setIsJoinOpen(false)}
          defaultRole={defaultJoinRole}
          projects={projects}
          onSuccessRegistered={handleRefreshStats}
        />
        <DonateModal
          isOpen={isDonateOpen}
          onClose={() => setIsDonateOpen(false)}
          defaultCause={defaultDonateCause}
          projects={projects}
          brand={siteContent.brand}
          contact={siteContent.contact}
          onSuccessDonated={handleRefreshStats}
        />
      </div>
    );
  }

  // ==============================================================
  // 3D. DEDICATED RCE ACHIEVEMENTS & HONORS PAGE VIEW
  // ==============================================================
  if (currentView === 'achievements') {
    return (
      <div className="rce-app-root">
        {scrollProgressBar}
        <Navbar
          brand={siteContent.brand}
          currentView={currentView}
          onNavigate={handleNavigate}
          onOpenJoin={handleOpenJoin}
          onOpenDonate={handleOpenDonate}
        />
        <main>
          <AchievementsPage
            achievements={achievements}
            onOpenJoin={(role?: string) => handleOpenJoin(role)}
            onBackToHome={() => handleNavigate('home')}
          />
        </main>
        <Footer
          brand={siteContent.brand}
          projects={projects}
        />
        <JoinModal
          isOpen={isJoinOpen}
          onClose={() => setIsJoinOpen(false)}
          defaultRole={defaultJoinRole}
          projects={projects}
          onSuccessRegistered={handleRefreshStats}
        />
        <DonateModal
          isOpen={isDonateOpen}
          onClose={() => setIsDonateOpen(false)}
          defaultCause={defaultDonateCause}
          projects={projects}
          brand={siteContent.brand}
          contact={siteContent.contact}
          onSuccessDonated={handleRefreshStats}
        />
      </div>
    );
  }

  // ==============================================================
  // 4. MAIN HOMEPAGE (CLEAN & UNCLUTTERED)
  // ==============================================================
  return (
    <div className="rce-app-root">
      {scrollProgressBar}
      <Navbar
        brand={siteContent.brand}
        currentView={currentView}
        onNavigate={handleNavigate}
        onOpenJoin={handleOpenJoin}
        onOpenDonate={handleOpenDonate}
      />

      <main>
        <Hero
          stats={stats}
          content={siteContent.hero}
          onOpenJoin={() => handleOpenJoin('Volunteer')}
          onOpenDonate={() => handleOpenDonate()}
        />

        <StatsRibbon
          stats={stats}
          onRefreshStats={handleRefreshStats}
          isLoading={isSyncingStats}
        />

        <MonthlyEventsCarousel items={monthlyEvents} />

        <VideoShowcase videos={videos} />

        <AboutSection
          content={siteContent.about}
          onOpenJoin={() => handleOpenJoin('Member')}
        />

        {/* Clean, high-impact Initiatives Spotlight linking directly to dedicated pages */}
        <InitiativesSpotlight
          projects={projects}
          events={events}
          onNavigateToProjects={() => handleNavigate('projects')}
          onNavigateToEvents={() => handleNavigate('events')}
        />

        <StoriesSection stories={stories} />

        <GallerySection items={gallery} />

        <ContactSection content={siteContent.contact} />
      </main>

      <Footer
        brand={siteContent.brand}
        projects={projects}
      />

      {/* Join RCE Modal */}
      <JoinModal
        isOpen={isJoinOpen}
        onClose={() => setIsJoinOpen(false)}
        defaultRole={defaultJoinRole}
        projects={projects}
        onSuccessRegistered={handleRefreshStats}
      />

      {/* Donate / Support Modal with official donation receipt */}
      <DonateModal
        isOpen={isDonateOpen}
        onClose={() => setIsDonateOpen(false)}
        defaultCause={defaultDonateCause}
        projects={projects}
        brand={siteContent.brand}
        contact={siteContent.contact}
        onSuccessDonated={handleRefreshStats}
      />

      {/* Built-in Event / Project Registration Modal */}
      <ProjectRegisterModal
        project={registerProject}
        onClose={() => setRegisterProject(null)}
        onSuccessRegistered={handleRefreshStats}
      />
    </div>
  );
}

export default App;
