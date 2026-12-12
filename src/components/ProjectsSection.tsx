import React, { useState, useMemo } from 'react';
import { ArrowRight, CheckCircle2, ExternalLink, Eye, Sparkles, X } from 'lucide-react';
import type { ProjectItem } from '../services/api';
import { getSafeImageUrl, getProjectActionType, sortProjectsMarathonFirst } from '../services/api';

interface ProjectsSectionProps {
  projects: ProjectItem[];
  onOpenDonate: (cause?: string) => void;
  onOpenJoin?: (role?: string) => void;
}

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  projects,
  onOpenDonate,
  onOpenJoin: _onOpenJoin,
}) => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const orderedProjects = useMemo(() => sortProjectsMarathonFirst(projects), [projects]);

  const dynamicCategories = Array.from(
    new Set(orderedProjects.map((p) => p.category?.trim()).filter(Boolean))
  ) as string[];

  const categories = ['All', ...dynamicCategories];

  const filteredProjects =
    selectedCategory === 'All'
      ? orderedProjects
      : orderedProjects.filter(
          (p) => p.category.toLowerCase() === selectedCategory.toLowerCase()
        );

  return (
    <section id="projects" className="projects-section">
      <div className="container">
        <div className="projects-header text-center">
          <span className="section-tag gold">Impactful Initiatives</span>
          <h2 className="section-title">
            Our Flagship <span className="text-gradient">Projects & Drives</span>
          </h2>
          <p className="section-subtitle">
            Every initiative addresses a critical community necessity. Explore our ongoing projects and choose how you would like to contribute.
          </p>

          {/* Category Filter Pills (Like MyKutumb modern filter UI) */}
          <div className="category-filter-bar">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`filter-pill ${selectedCategory === cat ? 'active' : ''}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Projects Grid */}
        <div className="projects-grid">
          {filteredProjects.map((project, index) => {
            const actionType = getProjectActionType(project);
            const percentage = Math.min(
              100,
              Math.round(((project.raised || 0) / (project.goal || 1)) * 100)
            );
            return (
              <div key={project.id} className="project-card card-hover">
                <div
                  className="project-img-box cursor-pointer"
                  onClick={() => setSelectedProject(project)}
                  title="Click to view full details"
                >
                  <img
                    src={getSafeImageUrl(project.image, 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=800&q=80')}
                    alt={project.title}
                    className="project-img"
                    loading={index < 3 ? 'eager' : 'lazy'}
                    decoding="async"
                  />
                  <div className="project-category-tag">{project.category}</div>
                </div>

                <div className="project-body">
                  <h3
                    className="project-title cursor-pointer"
                    title={project.title}
                    onClick={() => setSelectedProject(project)}
                  >
                    {project.title}
                  </h3>

                  <p className="project-desc">{project.tagline || project.description}</p>

                  {project.highlights && project.highlights.length > 0 && (
                    <ul className="project-highlights-mini">
                      {project.highlights.slice(0, 3).map((hl, i) => (
                        <li key={i}>
                          <CheckCircle2 size={13} className="text-emerald-600 flex-shrink-0" />
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* Fundraising Progress Bar (only in Donate mode) */}
                  {actionType === 'donate' && (
                    <div className="project-progress-box">
                      <div className="progress-label-row">
                        <span className="progress-raised">
                          Raised: <strong>₹{(project.raised || 0).toLocaleString('en-IN')}</strong>
                        </span>
                        <span className="progress-goal">
                          Goal: ₹{(project.goal || 0).toLocaleString('en-IN')}
                        </span>
                      </div>

                      <div className="progress-track" role="progressbar" aria-valuenow={percentage} aria-valuemin={0} aria-valuemax={100}>
                        <div
                          className="progress-fill"
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  )}

                  {/* Card Action Buttons */}
                  <div className="project-card-actions-row">
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="btn-card-details"
                      title="View full project details"
                    >
                      <Eye size={14} />
                      <span>Details</span>
                    </button>
                    {actionType === 'register' ? (
                      project.formUrl ? (
                        <a
                          href={project.formUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-card-register-now"
                          title={`Register for ${project.title}`}
                        >
                          <span>Register Now</span>
                          <ExternalLink size={14} />
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setSelectedProject(project)}
                          className="btn-card-register-now"
                        >
                          <span>Register Info</span>
                          <ArrowRight size={14} />
                        </button>
                      )
                    ) : (
                      <button
                        type="button"
                        onClick={() => onOpenDonate(project.title)}
                        className="btn-card-donate-now"
                      >
                        <span>Donate Now</span>
                        <ArrowRight size={15} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredProjects.length === 0 && (
          <div className="text-center py-12 text-slate-500">
            <p>No projects currently under this category. Check back soon!</p>
          </div>
        )}
      </div>

      {/* Project Full Details Modal */}
      {selectedProject && (
        <div
          className="modal-overlay event-details-modal-overlay"
          onClick={() => setSelectedProject(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-container event-details-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="event-modal-close-pill"
              onClick={() => setSelectedProject(null)}
              aria-label="Close project details"
            >
              <X size={18} />
            </button>

            <div className="event-modal-media">
              <img
                src={getSafeImageUrl(
                  selectedProject.image,
                  'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1200&q=80'
                )}
                alt={selectedProject.title}
                className="event-modal-img"
              />
              <div className="event-modal-img-overlay">
                <div className="event-modal-badge-group">
                  <span className="event-modal-cat-pill">{selectedProject.category}</span>
                  {selectedProject.badge && (
                    <span className="event-modal-status-pill">
                      <span className="status-pulse-dot"></span>
                      <span>{selectedProject.badge}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="event-modal-body">
              <div className="event-modal-header-section">
                <div className="modal-pre-title-tag">
                  <span className="dot-indicator"></span>
                  <span>RCE FLAGSHIP PROJECT</span>
                </div>
                <h2 className="event-modal-title">{selectedProject.title}</h2>
                <div className="event-modal-title-divider"></div>
              </div>

              <div className="event-modal-desc-container">
                <div className="modal-editorial-body">
                  <p>{selectedProject.description || selectedProject.tagline}</p>
                </div>
              </div>

              {selectedProject.highlights && selectedProject.highlights.length > 0 && (
                <div className="event-modal-highlights-container">
                  <div className="highlights-header-bar">
                    <div className="flex items-center gap-2.5">
                      <div className="highlights-sparkle-pill">
                        <Sparkles size={16} />
                      </div>
                      <h4 className="highlights-title">Key Highlights & Details</h4>
                    </div>
                  </div>
                  <div className="highlights-interactive-list">
                    {selectedProject.highlights.map((hl, i) => (
                      <div key={i} className="highlight-pill-row">
                        <div className="highlight-check-icon">
                          <CheckCircle2 size={16} />
                        </div>
                        <span className="highlight-text">{hl}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="event-modal-floating-footer">
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="btn-modal-dismiss btn-modal-dismiss-icon"
                  title="Close"
                  aria-label="Close"
                >
                  <X size={18} />
                </button>
                <div className="footer-right-actions">
                  {getProjectActionType(selectedProject) === 'register' && selectedProject.formUrl && (
                    <a
                      href={selectedProject.formUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-card-register-now px-5 py-2.5"
                    >
                      <span>Register Now</span>
                      <ExternalLink size={15} />
                    </a>
                  )}
                  {getProjectActionType(selectedProject) === 'donate' && (
                    <button
                      type="button"
                      onClick={() => {
                        const title = selectedProject.title;
                        setSelectedProject(null);
                        onOpenDonate(title);
                      }}
                      className="btn-modal-connect"
                    >
                      <span>Support / Donate</span>
                      <ArrowRight size={16} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
