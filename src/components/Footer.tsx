import React from 'react';
import type { BrandContent, ProjectItem } from '../services/api';

interface FooterProps {
  brand?: BrandContent;
  projects?: ProjectItem[];
}

export const Footer: React.FC<FooterProps> = ({ brand, projects = [] }) => {
  return (
    <footer className="site-footer">
      <div className="container footer-main-content">
        <div className="footer-grid">
          {/* Column 1: Brand & Mission */}
          <div className="footer-col-brand">
            <div className="brand-logo footer-brand">
              <div className="brand-logo-frame">
                <img src="/Rce.logo.png" alt="RCE - Right Club for Education" className="footer-logo-img" />
              </div>
              <div className="logo-text-group">
                <span className="brand-title text-white">{brand?.name || 'RCE'}</span>
                <span className="brand-subtitle footer-brand-subtitle">{brand?.subtitle || 'RIGHT CLUB FOR EDUCATION'}</span>
              </div>
            </div>
            <p className="footer-mission-text">
              {brand?.mission || 'A people-driven social movement inspired by compassion and collective civic action. Bridging resources to the vulnerable and fostering responsible young leaders.'}
            </p>
          </div>

          {/* Column 2: Navigation */}
          <div className="footer-col">
            <h4 className="footer-heading">Navigation</h4>
            <ul className="footer-nav-list">
              <li><a href="#hero">Home</a></li>
              <li><a href="#about">About Our Mission</a></li>
              <li><a href="#projects">Flagship Projects</a></li>
              <li><a href="#events">Upcoming Drives</a></li>
              <li><a href="#pillars">Pillars &amp; Leadership</a></li>
              <li><a href="#activity">Daily Activity</a></li>
              <li><a href="#stories">Voices of Change</a></li>
              <li><a href="#gallery">Impact Gallery</a></li>
              <li><a href="#contact">Contact Us</a></li>
            </ul>
          </div>

          {/* Column 3: Key Causes */}
          <div className="footer-col">
            <h4 className="footer-heading">Key Causes</h4>
            <ul className="footer-nav-list">
              {projects.length > 0 ? (
                projects.slice(0, 5).map((p) => (
                  <li key={p.id}>
                    <a href="#projects">{p.title}</a>
                  </li>
                ))
              ) : (
                <>
                  <li><a href="#projects">Vidhya Connect (Child Tutoring)</a></li>
                  <li><a href="#projects">Green Earth (Miyawaki Groves)</a></li>
                  <li><a href="#projects">Arogya Free Health & Eye Camps</a></li>
                  <li><a href="#projects">Annapoorna Hospital Food Drive</a></li>
                </>
              )}
            </ul>
          </div>

          {/* Column 4: Trust & Legal */}
          <div className="footer-col">
            <h4 className="footer-heading">Trust & Legal</h4>
            <div className="footer-legal-box">
              <p><strong>Trust Reg No:</strong> {brand?.trustReg || 'TN/CH/2021/84920'}</p>
              <p><strong>PAN:</strong> {brand?.pan || 'AAATR8492G'}</p>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="footer-bottom-bar">
          <p className="copyright-text">
            &copy; {new Date().getFullYear()} {brand?.subtitle || brand?.name || 'Right Club for Education'}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};
