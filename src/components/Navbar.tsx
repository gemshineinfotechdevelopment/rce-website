import React, { useState, useEffect, useRef } from 'react';
import {
  Heart,
  Users,
  Menu,
  X,
  Home,
  Video,
  Info,
  Layers,
  Calendar,
  Sparkles,
  Image as ImageIcon,
  Mail,
  Crown,
  Activity as ActivityIcon,
  Trophy,
  ChevronDown,
} from 'lucide-react';
import type { BrandContent } from '../services/api';

interface NavbarProps {
  brand?: BrandContent;
  currentView?: 'home' | 'projects' | 'events' | 'pillars' | 'activity' | 'achievements' | 'admin';
  onNavigate?: (view: 'home' | 'projects' | 'events' | 'pillars' | 'activity' | 'achievements', sectionId?: string) => void;
  onOpenJoin: (role?: string) => void;
  onOpenDonate: (cause?: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  brand,
  currentView = 'home',
  onNavigate,
  onOpenJoin,
  onOpenDonate,
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<'about' | 'media' | null>(null);
  const navPillRef = useRef<HTMLElement | null>(null);

  // Helper to safely close mobile drawer and clear active focus to prevent WAI-ARIA aria-hidden warnings
  const closeMobileMenu = () => {
    if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setMobileMenuOpen(false);
  };

  // Active Section / Segment state for live ScrollSpy
  const [activeSegment, setActiveSegment] = useState<string>(() => {
    if (currentView === 'projects') return 'projects';
    if (currentView === 'events') return 'events';
    if (currentView === 'pillars') return 'pillars';
    if (currentView === 'activity') return 'activity';
    if (currentView === 'achievements') return 'achievements';
    const hash = window.location.hash.replace('#', '');
    return hash || 'hero';
  });

  // Scroll Listener for Navbar shadow and blur
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock body scroll and listen for Escape key when mobile sidebar is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        closeMobileMenu();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  // Close desktop dropdowns on outside click or Escape
  useEffect(() => {
    if (!openDropdown) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (navPillRef.current && !navPillRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenDropdown(null);
    };
    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [openDropdown]);
  // Live ScrollSpy: Updates active segment smoothly as user scrolls through every section
  useEffect(() => {
    if (currentView === 'projects') {
      setActiveSegment('projects');
      return;
    }
    if (currentView === 'events') {
      setActiveSegment('events');
      return;
    }
    if (currentView === 'pillars') {
      setActiveSegment('pillars');
      return;
    }
    if (currentView === 'activity') {
      setActiveSegment('activity');
      return;
    }
    if (currentView === 'achievements') {
      setActiveSegment('achievements');
      return;
    }

    const segments = ['contact', 'gallery', 'stories', 'about', 'videos', 'hero'];

    const handleScrollSpy = () => {
      const scrollPosition = window.scrollY;
      const navOffset = 140; // navbar height + activation threshold

      // If at the very top of the page, default to hero
      if (scrollPosition < 120) {
        setActiveSegment('hero');
        return;
      }

      // Check sections from bottom to top
      for (const segId of segments) {
        const el = document.getElementById(segId);
        if (el) {
          const top = el.offsetTop - navOffset;
          if (scrollPosition >= top) {
            setActiveSegment(segId);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScrollSpy, { passive: true });
    handleScrollSpy();
    return () => window.removeEventListener('scroll', handleScrollSpy);
  }, [currentView]);

  // Smooth scroll handler
  const scrollToSection = (sectionId?: string) => {
    const id = sectionId ? sectionId.replace('#', '') : 'hero';
    setActiveSegment(id);

    const el = document.getElementById(id);
    if (el) {
      const navHeight = 74;
      const elementPosition = el.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - navHeight;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      });
      history.pushState(null, '', `#${id}`);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      history.pushState(null, '', '#hero');
    }
  };

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    view: 'home' | 'projects' | 'events' | 'pillars' | 'activity' | 'achievements',
    sectionId?: string
  ) => {
    e.preventDefault();
    setOpenDropdown(null);
    closeMobileMenu();

    if (view === 'projects') {
      setActiveSegment('projects');
      if (onNavigate) onNavigate('projects');
      else window.location.hash = '#projects';
      return;
    }

    if (view === 'events') {
      setActiveSegment('events');
      if (onNavigate) onNavigate('events');
      else window.location.hash = '#events';
      return;
    }

    if (view === 'pillars') {
      setActiveSegment('pillars');
      if (onNavigate) onNavigate('pillars');
      else window.location.hash = '#pillars';
      return;
    }

    if (view === 'activity') {
      setActiveSegment('activity');
      if (onNavigate) onNavigate('activity');
      else window.location.hash = '#activity';
      return;
    }

    if (view === 'achievements') {
      setActiveSegment('achievements');
      if (onNavigate) onNavigate('achievements');
      else window.location.hash = '#achievements';
      return;
    }

    // Home view navigation
    if (currentView !== 'home') {
      if (onNavigate) onNavigate('home', sectionId);
      else {
        window.location.hash = sectionId || '#hero';
      }
      setTimeout(() => {
        scrollToSection(sectionId);
      }, 80);
    } else {
      scrollToSection(sectionId);
    }
  };

  const isAboutGroupActive =
    activeSegment === 'about' ||
    activeSegment === 'pillars' ||
    activeSegment === 'activity' ||
    activeSegment === 'achievements';
  const isMediaGroupActive =
    activeSegment === 'videos' || activeSegment === 'gallery' || activeSegment === 'stories';

  return (
    <header className={`navbar-header ${isScrolled ? 'scrolled' : ''}`}>
      <div className="container nav-container">
        {/* Brand Logo Lockup */}
        <a
          href="#hero"
          onClick={(e) => handleLinkClick(e, 'home', '#hero')}
          className="brand-logo"
          aria-label="RCE Social Service Club Home"
        >
          <div className="brand-logo-frame">
            <img src="/Rce.logo.png" alt="RCE - Right Club for Education" className="brand-logo-img" loading="eager" decoding="async" />
          </div>
          <div className="logo-text-group">
            <span className="brand-title">{brand?.name || 'RCE'}</span>
            <span className="brand-subtitle">{brand?.subtitle || 'RIGHT CLUB FOR EDUCATION'}</span>
          </div>
        </a>

        {/* Streamlined Industry-Standard 6-Item Desktop Navigation */}
        <nav className="desktop-nav-pill" ref={navPillRef} aria-label="Main Navigation">
          <a
            href="#hero"
            onClick={(e) => handleLinkClick(e, 'home', '#hero')}
            className={`nav-link ${activeSegment === 'hero' ? 'active-pill' : ''}`}
          >
            Home
          </a>
          {/* About Dropdown: Our Mission, Pillars, Daily Activity */}
          <div
            className={`nav-dropdown-item ${openDropdown === 'about' ? 'open' : ''}`}
            onMouseEnter={() => setOpenDropdown('about')}
            onMouseLeave={() => setOpenDropdown((prev) => (prev === 'about' ? null : prev))}
          >
            <button
              type="button"
              className={`nav-link nav-dropdown-trigger ${isAboutGroupActive ? 'active-pill' : ''}`}
              onClick={() => setOpenDropdown((prev) => (prev === 'about' ? null : 'about'))}
              aria-expanded={openDropdown === 'about'}
              aria-haspopup="true"
            >
              <span>About</span>
              <ChevronDown size={14} className="nav-chevron" />
            </button>

            <div className="nav-dropdown-menu-wrap" role="menu">
              <div className="nav-dropdown-panel">
                <a
                  href="#about"
                  role="menuitem"
                  onClick={(e) => handleLinkClick(e, 'home', '#about')}
                  className={`nav-dropdown-link ${activeSegment === 'about' ? 'active' : ''}`}
                >
                  <span className="nav-dd-icon"><Info size={16} /></span>
                  <span className="nav-dd-text">
                    <span className="nav-dd-title">Our Mission</span>
                    <span className="nav-dd-sub">Vision, civic impact &amp; club story</span>
                  </span>
                </a>
                <a
                  href="#pillars"
                  role="menuitem"
                  onClick={(e) => handleLinkClick(e, 'pillars')}
                  className={`nav-dropdown-link ${activeSegment === 'pillars' ? 'active' : ''}`}
                >
                  <span className="nav-dd-icon"><Crown size={16} /></span>
                  <span className="nav-dd-text">
                    <span className="nav-dd-title">Pillars &amp; Leadership</span>
                    <span className="nav-dd-sub">Office bearers &amp; key mentors</span>
                  </span>
                </a>
                <a
                  href="#activity"
                  role="menuitem"
                  onClick={(e) => handleLinkClick(e, 'activity')}
                  className={`nav-dropdown-link ${activeSegment === 'activity' ? 'active' : ''}`}
                >
                  <span className="nav-dd-icon"><ActivityIcon size={16} /></span>
                  <span className="nav-dd-text">
                    <span className="nav-dd-title">Daily Activity</span>
                    <span className="nav-dd-sub">365-day field schedule &amp; routines</span>
                  </span>
                </a>
                <a
                  href="#achievements"
                  role="menuitem"
                  onClick={(e) => handleLinkClick(e, 'achievements')}
                  className={`nav-dropdown-link ${activeSegment === 'achievements' ? 'active' : ''}`}
                >
                  <span className="nav-dd-icon"><Trophy size={16} /></span>
                  <span className="nav-dd-text">
                    <span className="nav-dd-title">Achievements</span>
                    <span className="nav-dd-sub">Awards, honors &amp; milestones</span>
                  </span>
                </a>
              </div>
            </div>
          </div>
          <a
            href="#projects"
            onClick={(e) => handleLinkClick(e, 'projects')}
            className={`nav-link ${activeSegment === 'projects' ? 'active-pill' : ''}`}
          >
            Projects
          </a>

          <a
            href="#events"
            onClick={(e) => handleLinkClick(e, 'events')}
            className={`nav-link ${activeSegment === 'events' ? 'active-pill' : ''}`}
          >
            Events
          </a>

          {/* Media Dropdown: Impact Videos, Photo Gallery, Stories */}
          <div
            className={`nav-dropdown-item ${openDropdown === 'media' ? 'open' : ''}`}
            onMouseEnter={() => setOpenDropdown('media')}
            onMouseLeave={() => setOpenDropdown((prev) => (prev === 'media' ? null : prev))}
          >
            <button
              type="button"
              className={`nav-link nav-dropdown-trigger ${isMediaGroupActive ? 'active-pill' : ''}`}
              onClick={() => setOpenDropdown((prev) => (prev === 'media' ? null : 'media'))}
              aria-expanded={openDropdown === 'media'}
              aria-haspopup="true"
            >
              <span>Media</span>
              <ChevronDown size={14} className="nav-chevron" />
            </button>

            <div className="nav-dropdown-menu-wrap" role="menu">
              <div className="nav-dropdown-panel">
                <a
                  href="#videos"
                  role="menuitem"
                  onClick={(e) => handleLinkClick(e, 'home', '#videos')}
                  className={`nav-dropdown-link ${activeSegment === 'videos' ? 'active' : ''}`}
                >
                  <span className="nav-dd-icon"><Video size={16} /></span>
                  <span className="nav-dd-text">
                    <span className="nav-dd-title">Impact Videos</span>
                    <span className="nav-dd-sub">YouTube documentaries &amp; reels</span>
                  </span>
                </a>
                <a
                  href="#gallery"
                  role="menuitem"
                  onClick={(e) => handleLinkClick(e, 'home', '#gallery')}
                  className={`nav-dropdown-link ${activeSegment === 'gallery' ? 'active' : ''}`}
                >
                  <span className="nav-dd-icon"><ImageIcon size={16} /></span>
                  <span className="nav-dd-text">
                    <span className="nav-dd-title">Photo Gallery</span>
                    <span className="nav-dd-sub">Snapshots from community drives</span>
                  </span>
                </a>
                <a
                  href="#stories"
                  role="menuitem"
                  onClick={(e) => handleLinkClick(e, 'home', '#stories')}
                  className={`nav-dropdown-link ${activeSegment === 'stories' ? 'active' : ''}`}
                >
                  <span className="nav-dd-icon"><Sparkles size={16} /></span>
                  <span className="nav-dd-text">
                    <span className="nav-dd-title">Voices of Change</span>
                    <span className="nav-dd-sub">Volunteer &amp; member testimonials</span>
                  </span>
                </a>
              </div>
            </div>
          </div>
          <a
            href="#contact"
            onClick={(e) => handleLinkClick(e, 'home', '#contact')}
            className={`nav-link ${activeSegment === 'contact' ? 'active-pill' : ''}`}
          >
            Contact
          </a>
        </nav>

        {/* Action Buttons: Clean symmetrical alignment */}
        <div className="nav-actions">
          {/* Quick Donate Button */}
          <button
            type="button"
            onClick={() => onOpenDonate()}
            className="btn-primary btn-nav-donate"
            aria-label="Open donation modal"
            title="Donate"
          >
            <Heart size={16} fill="currentColor" />
            <span>Donate</span>
          </button>

          {/* Signature Join Us Button */}
          <button
            type="button"
            onClick={() => onOpenJoin()}
            className="btn-secondary btn-nav-join"
            aria-label="Open join us modal"
            title="Join Us"
          >
            <Users size={16} />
            <span>Join Us</span>
          </button>

          {/* Mobile Menu Hamburger */}
          <button
            type="button"
            className="mobile-toggle-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Backdrop */}
      {mobileMenuOpen && (
        <div
          className="mobile-nav-backdrop"
          onClick={closeMobileMenu}
          aria-label="Close mobile navigation"
        />
      )}

      {/* Mobile Off-Canvas Sidebar */}
      <aside 
        className={`mobile-menu-drawer ${mobileMenuOpen ? 'open' : ''}`} 
        aria-hidden={!mobileMenuOpen}
        inert={!mobileMenuOpen ? true : undefined}
      >
        <div className="mobile-drawer-header">
          <div className="mobile-drawer-brand">
            <div className="mobile-drawer-logo-wrap">
              <img src="/Rce.logo.png" alt="RCE Logo" className="mobile-drawer-logo" />
            </div>
            <div className="mobile-drawer-titles">
              <span className="mobile-drawer-name">{brand?.name || 'RCE'}</span>
              <span className="mobile-drawer-tagline">{brand?.subtitle || 'RIGHT CLUB FOR EDUCATION'}</span>
            </div>
          </div>
          <button
            type="button"
            className="mobile-drawer-close-btn"
            onClick={closeMobileMenu}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mobile-nav-links">
          <a
            href="#hero"
            onClick={(e) => handleLinkClick(e, 'home', '#hero')}
            className={`mobile-nav-link ${activeSegment === 'hero' ? 'active' : ''}`}
          >
            <Home size={18} className="text-blue-600 flex-shrink-0" />
            <span>Home</span>
          </a>
          <a
            href="#projects"
            onClick={(e) => handleLinkClick(e, 'projects')}
            className={`mobile-nav-link ${activeSegment === 'projects' ? 'active' : ''}`}
          >
            <Layers size={18} className="text-blue-600 flex-shrink-0" />
            <span>Projects</span>
          </a>
          <a
            href="#events"
            onClick={(e) => handleLinkClick(e, 'events')}
            className={`mobile-nav-link ${activeSegment === 'events' ? 'active' : ''}`}
          >
            <Calendar size={18} className="text-blue-600 flex-shrink-0" />
            <span>Events</span>
          </a>

          <div className="mobile-nav-group-label">ABOUT RCE</div>
          <a
            href="#about"
            onClick={(e) => handleLinkClick(e, 'home', '#about')}
            className={`mobile-nav-link ${activeSegment === 'about' ? 'active' : ''}`}
          >
            <Info size={18} className="text-blue-600 flex-shrink-0" />
            <span>Our Mission</span>
          </a>
          <a
            href="#pillars"
            onClick={(e) => handleLinkClick(e, 'pillars')}
            className={`mobile-nav-link ${activeSegment === 'pillars' ? 'active' : ''}`}
          >
            <Crown size={18} className="text-blue-600 flex-shrink-0" />
            <span>Pillars &amp; Leadership</span>
          </a>
          <a
            href="#activity"
            onClick={(e) => handleLinkClick(e, 'activity')}
            className={`mobile-nav-link ${activeSegment === 'activity' ? 'active' : ''}`}
          >
            <ActivityIcon size={18} className="text-blue-600 flex-shrink-0" />
            <span>Daily Activity</span>
          </a>
          <a
            href="#achievements"
            onClick={(e) => handleLinkClick(e, 'achievements')}
            className={`mobile-nav-link ${activeSegment === 'achievements' ? 'active' : ''}`}
          >
            <Trophy size={18} className="text-blue-600 flex-shrink-0" />
            <span>Achievements</span>
          </a>

          <div className="mobile-nav-group-label">MEDIA &amp; IMPACT</div>
          <a
            href="#videos"
            onClick={(e) => handleLinkClick(e, 'home', '#videos')}
            className={`mobile-nav-link ${activeSegment === 'videos' ? 'active' : ''}`}
          >
            <Video size={18} className="text-blue-600 flex-shrink-0" />
            <span>Impact Videos</span>
          </a>
          <a
            href="#gallery"
            onClick={(e) => handleLinkClick(e, 'home', '#gallery')}
            className={`mobile-nav-link ${activeSegment === 'gallery' ? 'active' : ''}`}
          >
            <ImageIcon size={18} className="text-blue-600 flex-shrink-0" />
            <span>Photo Gallery</span>
          </a>
          <a
            href="#stories"
            onClick={(e) => handleLinkClick(e, 'home', '#stories')}
            className={`mobile-nav-link ${activeSegment === 'stories' ? 'active' : ''}`}
          >
            <Sparkles size={18} className="text-blue-600 flex-shrink-0" />
            <span>Voices of Change</span>
          </a>

          <div className="mobile-nav-group-label">CONNECT</div>
          <a
            href="#contact"
            onClick={(e) => handleLinkClick(e, 'home', '#contact')}
            className={`mobile-nav-link ${activeSegment === 'contact' ? 'active' : ''}`}
          >
            <Mail size={18} className="text-blue-600 flex-shrink-0" />
            <span>Contact</span>
          </a>
        </div>

        <div className="mobile-menu-actions">
          <button
            type="button"
            onClick={() => {
              closeMobileMenu();
              onOpenDonate();
            }}
            className="btn-primary w-full"
          >
            <Heart size={16} fill="currentColor" /> Donate Now
          </button>
          <button
            type="button"
            onClick={() => {
              closeMobileMenu();
              onOpenJoin();
            }}
            className="btn-secondary w-full"
          >
            <Users size={16} /> Join RCE Family
          </button>
        </div>
      </aside>
    </header>
  );
};
