import React from 'react';
import { CheckCircle, ArrowRight } from 'lucide-react';
import { getSafeImageUrl, type AboutContent } from '../services/api';

interface AboutSectionProps {
  content?: AboutContent;
  onOpenJoin: () => void;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ content, onOpenJoin }) => {
  const tag = content?.tag || 'About RCE';
  const title = content?.title ?? 'Empowering Youth Through ';
  const titleGradient = content?.titleGradient || 'Education & Service';
  const subtitle = content?.subtitle ||
    'Right Club for Education unites passionate students, teachers, and volunteers to widen learning opportunities across communities.';
  const storyHeading = content?.storyHeading || 'From a Campus Initiative to a Statewide Educational Movement';
  const storyParagraph1 = content?.storyParagraph1 ||
    'RCE began with dedicated students committed to ensuring every child has textbooks, evening coaching, and a supportive learning environment.';
  const storyParagraph2 = content?.storyParagraph2 ||
    'Today, we connect volunteers, educators, and communities across chapters to run coaching hubs, school kit drives, and awareness campaigns.';

  const checklist1 = content?.checklist1 || '100% of public contributions support direct on-ground drives';
  const checklist2 = content?.checklist2 || 'Transparent community reporting across every initiative';
  const checklist3 = content?.checklist3 || 'Active youth & educator volunteers across chapters';

  const imageUrl = getSafeImageUrl(
    content?.imageUrl,
    'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=800&q=80'
  );

  return (
    <section id="about" className="about-section">
      <div className="container">
        <div className="about-header text-center">
          <span className="section-tag gold">{tag}</span>
          <h2 className="section-title">
            {title}<span className="text-gradient">{titleGradient}</span>
          </h2>
          <p className="section-subtitle">
            {subtitle}
          </p>
        </div>

        {/* 2-Column Story Grid */}
        <div className="about-story-grid">
          <div className="about-story-content">
            <h3 className="story-heading">{storyHeading}</h3>
            <p className="story-paragraph">
              {storyParagraph1}
            </p>
            <p className="story-paragraph">
              {storyParagraph2}
            </p>

            <div className="story-checklist">
              {checklist1 && (
                <div className="checklist-item">
                  <CheckCircle size={18} color="#2563eb" className="flex-shrink-0" />
                  <span>{checklist1}</span>
                </div>
              )}
              {checklist2 && (
                <div className="checklist-item">
                  <CheckCircle size={18} color="#2563eb" className="flex-shrink-0" />
                  <span>{checklist2}</span>
                </div>
              )}
              {checklist3 && (
                <div className="checklist-item">
                  <CheckCircle size={18} color="#2563eb" className="flex-shrink-0" />
                  <span>{checklist3}</span>
                </div>
              )}
            </div>

            <div className="about-cta-row">
              <button type="button" onClick={onOpenJoin} className="btn-secondary">
                <span>Become A Member</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>

          <div className="about-story-visual">
            <div className="story-image-wrapper">
              <img 
                src={imageUrl} 
                alt="RCE volunteers supporting student learning"
                className="story-main-img"
                decoding="async"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
