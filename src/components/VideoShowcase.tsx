import React, { useState } from 'react';
import {
  Play,
  Tv,
  ExternalLink,
  MapPin,
  Clock,
  Layers,
  ChevronRight
} from 'lucide-react';
import type { VideoItem } from '../services/api';
import { getYouTubeEmbedUrl, getYouTubeThumbnail } from '../services/api';

interface VideoShowcaseProps {
  videos: VideoItem[];
}

export const VideoShowcase: React.FC<VideoShowcaseProps> = ({ videos }) => {
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
  const [autoPlayActive, setAutoPlayActive] = useState<boolean>(false);
  const [isPlayerActive, setIsPlayerActive] = useState<boolean>(false);

  // If no videos provided, do not render or show empty state gracefully
  if (!videos || videos.length === 0) {
    return null;
  }

  // Determine current active video (default to featured or first video)
  const currentVideo =
    videos.find((v) => v.id === selectedVideoId) ||
    videos.find((v) => v.featured) ||
    videos[0];

  const handleSelectVideo = (video: VideoItem) => {
    setSelectedVideoId(video.id);
    setAutoPlayActive(true);
    setIsPlayerActive(true);
  };

  return (
    <section id="videos" className="video-showcase-section">
      <div className="container">
        {/* Section Header */}
        <div className="video-section-header">
          <div className="section-tag-gold-pill">
            <Tv size={14} className="text-sky-400" />
            <span>Impact Highlights</span>
          </div>

          <h2 className="video-section-title">
            Our Drives <span className="title-gradient-gold">In Action</span>
          </h2>
          <p className="video-section-subtitle">
            Highlights from school programs, educational conclaves, and community outreach drives.
          </p>
        </div>

        {/* Cinema Theater Stage */}
        <div className="cinema-theater-stage">
          {/* Main Cinema Screen (Left) */}
          <div className="cinema-main-stage">
            <div className="cinema-screen-frame">
              <div className="video-iframe-wrapper">
                {isPlayerActive ? (
                  <iframe
                    src={getYouTubeEmbedUrl(currentVideo.youtubeId, autoPlayActive)}
                    title={currentVideo.title}
                    width="100%"
                    height="100%"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                    className="youtube-cinema-iframe"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setAutoPlayActive(true);
                      setIsPlayerActive(true);
                    }}
                    className="cinema-poster-trigger"
                    aria-label={`Play video: ${currentVideo.title}`}
                    title={`Play ${currentVideo.title}`}
                  >
                    <img
                      src={getYouTubeThumbnail(currentVideo.youtubeId)}
                      alt={currentVideo.title}
                      className="cinema-poster-img"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src =
                          'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1200&q=80';
                      }}
                    />
                    <div className="cinema-poster-scrim" aria-hidden="true" />
                    <div className="cinema-poster-topbar">
                      <img
                        src="/Rce.logo.png"
                        alt=""
                        className="cinema-poster-logo"
                      />
                      <span className="cinema-poster-title">{currentVideo.title}</span>
                    </div>
                    <span className="cinema-poster-play-btn" aria-hidden="true">
                      <Play size={28} fill="currentColor" className="ml-0.5" />
                    </span>
                  </button>
                )}
              </div>
            </div>

            {/* Current Video Control Bar / Details */}
            <div className="cinema-meta-box">
              <div className="cinema-meta-top">
                <div className="flex items-center gap-2 flex-wrap">
                  {currentVideo.duration && (
                    <span className="cinema-pill-meta">
                      <Clock size={12} /> {currentVideo.duration}
                    </span>
                  )}
                  {currentVideo.location && (
                    <span className="cinema-pill-meta">
                      <MapPin size={12} /> {currentVideo.location}
                    </span>
                  )}
                </div>

                <a
                  href={currentVideo.youtubeUrl || `https://www.youtube.com/watch?v=${currentVideo.youtubeId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-watch-youtube"
                  title="Watch on official YouTube channel"
                >
                  <span>Watch on YouTube</span>
                  <ExternalLink size={13} />
                </a>
              </div>

              <h3 className="cinema-video-title">{currentVideo.title}</h3>
              {currentVideo.description && (
                <p className="cinema-video-desc">{currentVideo.description}</p>
              )}
            </div>
          </div>

          {/* Side Playlist Reel ("side la run agura marii") */}
          <div className="cinema-side-reel">
            <div className="side-reel-header">
              <div className="flex items-center gap-2">
                <Layers size={16} className="text-sky-400" />
                <h4>Impact Reel Playlist</h4>
              </div>
              <span className="side-reel-count">{videos.length} Videos</span>
            </div>

            <div className="side-reel-list custom-cinema-scrollbar">
              {videos.map((video) => {
                const isSelected = video.id === currentVideo.id;
                const thumb = getYouTubeThumbnail(video.youtubeId);

                return (
                  <div
                    key={video.id}
                    className={`side-reel-card ${isSelected ? 'active' : ''}`}
                    onClick={() => handleSelectVideo(video)}
                    role="button"
                    tabIndex={0}
                    aria-label={`Play video: ${video.title}`}
                  >
                    {/* Thumbnail with overlay */}
                    <div className="side-reel-thumb-box">
                      <img
                        src={thumb}
                        alt={video.title}
                        className="side-reel-thumb-img"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          // Fallback to high quality or hero placeholder if thumbnail fails
                          (e.currentTarget as HTMLImageElement).src =
                            'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=400&q=80';
                        }}
                      />
                      <div className="side-reel-overlay">
                        {isSelected ? (
                          <div className="cinema-playing-bars">
                            <span className="bar bar1"></span>
                            <span className="bar bar2"></span>
                            <span className="bar bar3"></span>
                          </div>
                        ) : (
                          <div className="side-reel-play-icon">
                            <Play size={14} fill="currentColor" />
                          </div>
                        )}
                      </div>
                      {video.duration && (
                        <span className="side-reel-duration">{video.duration}</span>
                      )}
                    </div>

                    {/* Meta info */}
                    <div className="side-reel-info">
                      {video.location && (
                        <span className="side-reel-location mb-1 block">{video.location}</span>
                      )}
                      <h5 className="side-reel-title">{video.title}</h5>
                    </div>

                    <div className="side-reel-arrow">
                      <ChevronRight size={16} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
