import React from 'react';
import type { BrandContent, ProjectItem } from '../services/api';

interface FooterProps {
  brand?: BrandContent;
  projects?: ProjectItem[];
}

export const Footer: React.FC<FooterProps> = ({ brand }) => {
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
              {brand?.mission || 'Empowering students, schools, and communities through accessible education, mentorship, and youth-led social initiatives.'}
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div className="footer-col">
            <h4 className="footer-heading">Quick Links</h4>
            <ul className="footer-nav-list">
              <li><a href="#hero">Home</a></li>
              <li><a href="#about">About RCE</a></li>
              <li><a href="#projects">Projects</a></li>
              <li><a href="#events">Events</a></li>
              <li><a href="#pillars">Pillars</a></li>
              <li><a href="#activity">Daily Activity</a></li>
              <li><a href="#achievements">Achievements</a></li>
              <li><a href="#contact">Contact</a></li>
            </ul>
          </div>

          {/* Column 3: Trust & Legal */}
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
