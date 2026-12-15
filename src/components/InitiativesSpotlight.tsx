import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import type { ProjectItem, ClubEvent } from '../services/api';
import { getSafeImageUrl, sortProjectsMarathonFirst } from '../services/api';

interface InitiativesSpotlightProps {
  projects: ProjectItem[];
  events: ClubEvent[];
  onNavigateToProjects: () => void;
  onNavigateToEvents: () => void;
}

export const InitiativesSpotlight: React.FC<InitiativesSpotlightProps> = ({
  projects,
  events,
  onNavigateToProjects,
  onNavigateToEvents,
}) => {
  const orderedProjects = sortProjectsMarathonFirst(projects);
  const featuredProject =
    orderedProjects.find(
      (p) =>
        p.image &&
        !p.image.includes('wlg5whcb71akjg9dakft') &&
        !p.image.toLowerCase().includes('qr')
    ) || orderedProjects[0];

  const cleanProjectImage =
    featuredProject?.image &&
    !featuredProject.image.includes('wlg5whcb71akjg9dakft') &&
    !featuredProject.image.toLowerCase().includes('qr')
      ? featuredProject.image
      : 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=800&q=80';

  const featuredEvent =
    events.find(
      (e) =>
        e.image &&
        !e.image.toLowerCase().includes('qr')
    ) || events[0] || events[1];

  return (
    <section className="initiatives-spotlight-section">
      <div className="container">
        {/* Section Header */}
        <div className="spotlight-header text-center max-w-2xl mx-auto mb-10">
          <span className="section-tag gold inline-flex items-center gap-1.5 mb-2.5">
            <Sparkles size={14} />
            <span>Our Initiatives</span>
          </span>
          <h2 className="section-title">
            Projects & <span className="text-gradient">Educational Events</span>
          </h2>
          <p className="section-subtitle">
            Explore our ongoing educational causes and community events across chapters.
          </p>
        </div>

        {/* Dual Spotlight Cards Grid */}
        <div className="spotlight-grid">
          {/* Card 1: Flagship Projects */}
          <div className="spotlight-card project-spotlight">
            <div className="spotlight-card-media">
              {featuredProject ? (
                <img
                  src={getSafeImageUrl(
                    cleanProjectImage,
                    'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=800&q=80'
                  )}
                  alt="RCE Flagship Projects"
                  className="spotlight-img"
                  loading="eager"
                  decoding="async"
                />
              ) : (
                <div className="spotlight-img-placeholder" />
              )}
              <div className="spotlight-overlay-stat">
                <strong>{projects.length}</strong>
                <span>Projects</span>
              </div>
            </div>

            <div className="spotlight-card-content">
              <h3 className="spotlight-title">Flagship Causes & Programs</h3>
              <p className="spotlight-desc">
                Daily ₹5 Paadasaalai evening tutoring hubs, free school supply kits, and community welfare initiatives.
              </p>

              <button
                type="button"
                onClick={onNavigateToProjects}
                className="btn-primary btn-spotlight"
              >
                <span>Explore Projects</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>

          {/* Card 2: Educational Events */}
          <div className="spotlight-card event-spotlight">
            <div className="spotlight-card-media">
              {featuredEvent ? (
                <img
                  src={getSafeImageUrl(
                    featuredEvent.image,
                    'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80'
                  )}
                  alt="RCE Educational Events"
                  className="spotlight-img"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="spotlight-img-placeholder" />
              )}
              <div className="spotlight-overlay-stat emerald">
                <strong>{events.length}</strong>
                <span>Events</span>
              </div>
            </div>

            <div className="spotlight-card-content">
              <h3 className="spotlight-title">Educational Conclaves & Events</h3>
              <p className="spotlight-desc">
                State-level Kalvi Mela student festivals, White Marathon awareness rallies, and teacher felicitation ceremonies.
              </p>

              <button
                type="button"
                onClick={onNavigateToEvents}
                className="btn-primary btn-spotlight emerald"
              >
                <span>Explore Events</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
