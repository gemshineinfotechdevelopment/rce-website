import React, { useState, useMemo } from 'react';
import {
  Heart,
  Search,
  ArrowLeft,
  ArrowRight,
  Target,
  Sparkles,
  ChevronRight,
  ShieldCheck,
  X,
  ExternalLink,
  CheckCircle2,
  Eye,
} from 'lucide-react';
import type { ProjectItem } from '../services/api';
import { getSafeImageUrl, getProjectActionType, sortProjectsMarathonFirst } from '../services/api';

interface ProjectsPageProps {
  projects: ProjectItem[];
  onOpenDonate: (cause?: string) => void;
  onOpenJoin?: (role?: string) => void;
  onBackToHome: () => void;
}

export const ProjectsPage: React.FC<ProjectsPageProps> = ({
  projects,
  onOpenDonate,
  onOpenJoin: _onOpenJoin,
  onBackToHome,
}) => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const orderedProjects = useMemo(() => sortProjectsMarathonFirst(projects), [projects]);

  // Dynamically derive categories
  const categories = useMemo(() => {
    const dynamicCategories = Array.from(
      new Set(orderedProjects.map((p) => p.category?.trim()).filter(Boolean))
    ) as string[];
    return ['All', ...dynamicCategories];
  }, [orderedProjects]);

  // Filter projects by category and search query
  const filteredProjects = useMemo(() => {
    return orderedProjects.filter((p) => {
      const matchesCategory =
        selectedCategory === 'All' ||
        p.category.toLowerCase() === selectedCategory.toLowerCase();

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        (p.tagline && p.tagline.toLowerCase().includes(q)) ||
        (p.description && p.description.toLowerCase().includes(q)) ||
        p.category.toLowerCase().includes(q);

      return matchesCategory && matchesSearch;
    });
  }, [orderedProjects, selectedCategory, searchQuery]);

  // Calculate totals
  const totalRaised = useMemo(() => {
    return orderedProjects.reduce((acc, p) => acc + (p.raised || 0), 0);
  }, [orderedProjects]);

  return (
    <div className="dedicated-page-view">
      {/* Page Hero Header Banner */}
      <section className="dedicated-page-hero">
        <div className="container">
          {/* Breadcrumbs & Back Navigation */}
          <div className="page-breadcrumb-nav">
            <button
              type="button"
              onClick={onBackToHome}
              className="page-back-btn"
              title="Return to Home Page"
            >
              <ArrowLeft size={16} />
              <span>Back to Home</span>
            </button>
            <div className="page-breadcrumbs">
              <span className="breadcrumb-link" onClick={onBackToHome}>
                Home
              </span>
              <ChevronRight size={14} className="breadcrumb-separator" />
              <span className="breadcrumb-current">Projects & Causes</span>
            </div>
          </div>

          <div className="dedicated-hero-content text-center max-w-3xl mx-auto">
            <span className="section-tag gold inline-flex items-center gap-1.5 mb-3">
              <Sparkles size={14} />
              <span>COMMUNITY INITIATIVES & GRASSROOTS CAUSES</span>
            </span>
            <h1 className="dedicated-page-title">
              Our Flagship <span className="text-gradient">Projects & Drives</span>
            </h1>
            <p className="dedicated-page-subtitle">
              Every initiative addresses an urgent community necessity across education, healthcare,
              environmental restoration, and rural skill development. Choose how you would like to contribute.
            </p>

            {/* Quick Metrics Ribbon */}
            <div className="page-metrics-ribbon">
              <div className="page-metric-pill">
                <Target size={16} className="text-blue-700" />
                <span>
                  <strong>{orderedProjects.length}</strong> Flagship Causes
                </span>
              </div>
              <div className="page-metric-pill">
                <Heart size={16} className="text-rose-600" />
                <span>
                  <strong>₹{totalRaised.toLocaleString('en-IN')}</strong> Community Contributions
                </span>
              </div>
              <div className="page-metric-pill">
                <ShieldCheck size={16} className="text-emerald-700" />
                <span>
                  <strong>100%</strong> Direct Community Impact
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <section className="dedicated-content-section">
        <div className="container">
          {/* Filter & Search Toolbar */}
          <div className="dedicated-toolbar-wrap">
            {/* Category Filter Pills */}
            <div className="category-filter-bar flex-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`category-pill ${selectedCategory === cat ? 'active' : ''}`}
                >
                  {cat === 'All' ? 'All Causes' : cat}
                </button>
              ))}
            </div>

            {/* Search Input Box */}
            <div className="dedicated-search-box">
              <Search size={16} className="text-slate-400 flex-shrink-0" />
              <input
                type="text"
                placeholder="Search projects by title, category, keyword..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="dedicated-search-input"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="search-clear-btn"
                  title="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Results Summary Bar */}
          <div className="dedicated-results-meta">
            <span className="results-count-text">
              Showing <strong>{filteredProjects.length}</strong> of {orderedProjects.length} initiatives
              {selectedCategory !== 'All' && ` under "${selectedCategory}"`}
              {searchQuery && ` matching "${searchQuery}"`}
            </span>
            {(selectedCategory !== 'All' || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
                className="clear-all-filters-btn"
              >
                Reset Filters
              </button>
            )}
          </div>

          {/* Projects Cards Grid */}
          {filteredProjects.length > 0 ? (
            <div className="projects-grid">
              {filteredProjects.map((project, index) => {
                const actionType = getProjectActionType(project);
                const percent = Math.min(
                  100,
                  Math.round(((project.raised || 0) / (project.goal || 1)) * 100)
                );
                return (
                  <article key={project.id} className="project-card card-hover">
                    <div
                      className="project-media cursor-pointer"
                      onClick={() => setSelectedProject(project)}
                      title="Click to view full details"
                    >
                      <img
                        src={getSafeImageUrl(
                          project.image,
                          'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=800&q=80'
                        )}
                        alt={project.title}
                        className="project-img"
                        loading={index < 4 ? "eager" : "lazy"}
                        decoding="async"
                      />
                      <span className="project-category-badge">{project.category}</span>
                    </div>

                    <div className="project-content">
                      <h3
                        className="project-title cursor-pointer"
                        title={project.title}
                        onClick={() => setSelectedProject(project)}
                      >
                        {project.title}
                      </h3>

                      <p className="project-desc">
                        {project.tagline || project.description}
                      </p>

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

                      {/* Fundraising Progress Bar (only when project mode is Donate / Fundraise) */}
                      {actionType === 'donate' && (
                        <div className="project-progress-wrap">
                          <div className="progress-labels">
                            <span className="raised-label">
                              Raised: <strong>₹{(project.raised || 0).toLocaleString('en-IN')}</strong>
                            </span>
                            <span className="goal-label">
                              Goal: ₹{(project.goal || 0).toLocaleString('en-IN')}
                            </span>
                          </div>
                          <div className="progress-track" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
                            <div className="progress-fill" style={{ width: `${percent}%` }}></div>
                          </div>
                        </div>
                      )}

                      {/* Action Buttons */}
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
                            title={`Contribute to ${project.title}`}
                          >
                            <span>Donate Now</span>
                            <ArrowRight size={15} />
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="empty-state-card text-center py-16">
              <Heart size={44} className="mx-auto text-blue-600 mb-3 opacity-60" />
              <h3 className="text-lg font-bold text-slate-900 mb-1">No Projects Found</h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto mb-4">
                We couldn't find any initiatives matching your selected filters. Try searching with different keywords.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
                className="btn-primary text-sm px-5 py-2.5"
              >
                View All Projects
              </button>
            </div>
          )}

          {/* Bottom Back Button & CTA */}
          <div className="dedicated-bottom-nav">
            <button
              type="button"
              onClick={onBackToHome}
              className="btn-outline inline-flex items-center gap-2"
            >
              <ArrowLeft size={16} />
              <span>Back to Home Page</span>
            </button>
          </div>
        </div>
      </section>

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
    </div>
  );
};
