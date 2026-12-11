import React, { useState } from 'react';
import { Quote, Sparkles, Users, Award } from 'lucide-react';
import type { StoryItem, StoryCategory } from '../services/api';
import { getStoryCategory, getSafeImageUrl } from '../services/api';

interface StoriesSectionProps {
  stories: StoryItem[];
}

export const StoriesSection: React.FC<StoriesSectionProps> = ({ stories }) => {
  const [activeFilter, setActiveFilter] = useState<'all' | StoryCategory>('all');

  const memberStories = stories.filter((s) => getStoryCategory(s) === 'member');
  const guestStories = stories.filter((s) => getStoryCategory(s) === 'guest');

  const renderStoryCard = (story: StoryItem, type: StoryCategory) => {
    const isMember = type === 'member';
    const fallbackAvatar =
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80';

    return (
      <div
        key={story.id}
        className={`story-card card-hover ${isMember ? 'story-card-member' : 'story-card-guest'}`}
      >
        <div className="story-card-top-bar">
          <div className="story-quote-icon">
            <Quote size={28} color={isMember ? '#93c5fd' : '#bae6fd'} />
          </div>

          <div className="story-badges-row">
            <span className={`story-type-pill ${isMember ? 'member' : 'guest'}`}>
              {isMember ? (
                <>
                  <Users size={11} />
                  <span>RCE Member</span>
                </>
              ) : (
                <>
                  <Award size={11} />
                  <span>Distinguished Guest</span>
                </>
              )}
            </span>
            {story.impactTag && (
              <span className="story-impact-badge">
                <span>{story.impactTag}</span>
              </span>
            )}
          </div>
        </div>

        <p className="story-quote-text">"{story.quote}"</p>

        <div className="story-user-row">
          <img
            src={getSafeImageUrl(story.avatar, fallbackAvatar)}
            alt={story.name}
            className={`story-avatar ${isMember ? 'member' : 'guest'}`}
            loading="lazy"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = fallbackAvatar;
            }}
          />
          <div className="story-user-meta">
            <h4 className="story-user-name">{story.name}</h4>
            <p className="story-user-role">{story.role}</p>
            {story.location && <span className="story-location-tag">{story.location}</span>}
          </div>
        </div>
      </div>
    );
  };

  return (
    <section id="stories" className="stories-section">
      <div className="container">
        <div className="stories-header text-center">
          <span className="section-tag gold">
            <Sparkles size={14} color="#2563eb" />
            Testimonials & Voices of Impact
          </span>
          <h2 className="section-title">
            Voices from <span className="text-gradient">Members & Guests</span>
          </h2>
          <p className="section-subtitle">
            Dedicated experiences from our RCE volunteers & educators alongside reflections from our chief guests,
            principals, and parents.
          </p>

          {/* Filter Pills */}
          {stories.length > 0 && (
            <div className="stories-filter-bar">
              <button
                type="button"
                onClick={() => setActiveFilter('all')}
                className={`stories-filter-pill ${activeFilter === 'all' ? 'active' : ''}`}
              >
                <span>All Testimonials</span>
                <span className="stories-pill-count">{stories.length}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveFilter('member')}
                className={`stories-filter-pill ${activeFilter === 'member' ? 'active' : ''}`}
              >
                <Users size={14} />
                <span>RCE Members</span>
                <span className="stories-pill-count">{memberStories.length}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveFilter('guest')}
                className={`stories-filter-pill ${activeFilter === 'guest' ? 'active' : ''}`}
              >
                <Award size={14} />
                <span>Guests & Dignitaries</span>
                <span className="stories-pill-count">{guestStories.length}</span>
              </button>
            </div>
          )}
        </div>

        {/* Separated Two-Category Showcase */}
        {stories.length > 0 ? (
          <div className="stories-groups-stack">
            {/* Group 1: RCE Members */}
            {(activeFilter === 'all' || activeFilter === 'member') && (
              <div className="stories-category-block">
                <div className="stories-group-header member">
                  <div className="stories-group-title-wrap">
                    <div className="stories-group-icon member">
                      <Users size={20} />
                    </div>
                    <div>
                      <h3 className="stories-group-title">RCE Members & Volunteers</h3>
                      <p className="stories-group-subtitle">
                        Student mentors, educational coordinators & ground volunteers driving change
                      </p>
                    </div>
                  </div>
                  <span className="stories-group-badge member">
                    {memberStories.length} {memberStories.length === 1 ? 'Member' : 'Members'}
                  </span>
                </div>

                {memberStories.length > 0 ? (
                  <div className="stories-grid">
                    {memberStories.map((story) => renderStoryCard(story, 'member'))}
                  </div>
                ) : (
                  <div className="stories-empty-group">
                    <p>No RCE Member testimonials added yet. Publish one from the Admin Portal.</p>
                  </div>
                )}
              </div>
            )}

            {/* Group 2: Guests & Dignitaries */}
            {(activeFilter === 'all' || activeFilter === 'guest') && (
              <div className="stories-category-block">
                <div className="stories-group-header guest">
                  <div className="stories-group-title-wrap">
                    <div className="stories-group-icon guest">
                      <Award size={20} />
                    </div>
                    <div>
                      <h3 className="stories-group-title">Distinguished Guests & Beneficiaries</h3>
                      <p className="stories-group-subtitle">
                        Chief guests, educators, institutional partners & parents sharing their experience
                      </p>
                    </div>
                  </div>
                  <span className="stories-group-badge guest">
                    {guestStories.length} {guestStories.length === 1 ? 'Guest' : 'Guests'}
                  </span>
                </div>

                {guestStories.length > 0 ? (
                  <div className="stories-grid">
                    {guestStories.map((story) => renderStoryCard(story, 'guest'))}
                  </div>
                ) : (
                  <div className="stories-empty-group">
                    <p>No Guest testimonials added yet. Publish one from the Admin Portal.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-12 text-slate-500">
            <p>No testimonials published yet. Publish new stories from the Admin Portal.</p>
          </div>
        )}
      </div>
    </section>
  );
};
