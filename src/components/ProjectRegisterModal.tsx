import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  CheckCircle2,
  ClipboardCheck,
  Send,
  CalendarCheck2,
  MapPin,
} from 'lucide-react';
import { submitProjectRegistration, isMarathonProject, type ProjectItem } from '../services/api';

interface ProjectRegisterModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onSuccessRegistered?: () => void;
}

export const ProjectRegisterModal: React.FC<ProjectRegisterModalProps> = ({
  project,
  onClose,
  onSuccessRegistered,
}) => {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [ageCategory, setAgeCategory] = useState('18–25');
  const [gender, setGender] = useState('Male');
  const [city, setCity] = useState('Sivakasi');
  const [tshirtSize, setTshirtSize] = useState('M');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [notes, setNotes] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successData, setSuccessData] = useState<{ id: string; name: string; projectTitle: string } | null>(null);

  useEffect(() => {
    if (!project) return;
    setErrorMsg('');
    setSuccessData(null);
    document.body.style.overflow = 'hidden';

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleEsc);
    };
  }, [project, onClose]);

  if (!project) return null;

  const marathonMode = isMarathonProject(project);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!fullName.trim() || !phone.trim() || !email.trim()) {
      setErrorMsg('Please fill in Full Name, Phone Number, and Email Address.');
      return;
    }

    setLoading(true);
    try {
      const res = await submitProjectRegistration({
        projectId: project.id,
        projectTitle: project.title,
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        ageCategory,
        gender,
        city: city.trim() || 'Sivakasi',
        tshirtSize: marathonMode ? tshirtSize : 'Not Applicable',
        emergencyContact: emergencyContact.trim(),
        notes: notes.trim(),
      });

      setSuccessData({
        id: res.registrationId || 'RCE-REG-100001',
        name: fullName.trim(),
        projectTitle: project.title,
      });

      if (onSuccessRegistered) onSuccessRegistered();
    } catch (err: any) {
      setErrorMsg(err.message || 'Unable to submit registration. Please check backend connection.');
    } finally {
      setLoading(false);
    }
  };

  const resetAndClose = () => {
    setFullName('');
    setPhone('');
    setEmail('');
    setEmergencyContact('');
    setNotes('');
    setErrorMsg('');
    setSuccessData(null);
    onClose();
  };

  return createPortal(
    <div
      className="modal-overlay"
      onClick={resetAndClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Register for ${project.title}`}
    >
      <div className="modal-content modal-join" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div>
            <span className="section-tag gold">
              <ClipboardCheck size={12} color="#2563eb" />
              Live Event Registration
            </span>
            <h2 className="modal-title">{project.title}</h2>
            {project.badge && (
              <p className="text-xs text-slate-600 mt-1 flex items-center gap-1.5">
                <CalendarCheck2 size={13} className="text-blue-600" />
                <span>{project.badge}</span>
              </p>
            )}
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={resetAndClose}
            aria-label="Close registration modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="modal-body">
          {successData ? (
            <div className="join-success-card">
              <div className="success-icon-wrap">
                <CheckCircle2 size={54} color="#059669" />
              </div>
              <h3 className="success-heading">Registration Confirmed, {successData.name}!</h3>
              <p className="success-text">
                You are officially registered for <strong>{successData.projectTitle}</strong>. Keep your registration ID ready for event check-in.
              </p>

              <div className="app-id-pill">
                <span>Registration ID:</span>
                <strong>{successData.id}</strong>
              </div>

              <div className="success-actions">
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="btn-primary w-full"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="join-form">
              {project.tagline && (
                <div className="source-badge-bar">
                  <div className="flex items-center gap-2 text-xs text-slate-700">
                    <MapPin size={14} className="text-blue-600 flex-shrink-0" />
                    <span>{project.tagline}</span>
                  </div>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">1. Participant Details</label>
                <div className="form-row-2">
                  <div>
                    <label className="input-sublabel">Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Karthik Raja"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="form-input"
                    />
                  </div>
                  <div>
                    <label className="input-sublabel">Phone / WhatsApp Number *</label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. +91 98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="form-row-2 mt-3">
                  <div>
                    <label className="input-sublabel">Email Address *</label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. karthik@gmail.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="form-input"
                    />
                  </div>
                  <div>
                    <label className="input-sublabel">City / Town *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Sivakasi"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="form-input"
                    />
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">2. Event Category &amp; Info</label>
                <div className={marathonMode ? 'form-row-3' : 'form-row-2'}>
                  <div>
                    <label className="input-sublabel">Age Category *</label>
                    <select
                      value={ageCategory}
                      onChange={(e) => setAgeCategory(e.target.value)}
                      className="form-input"
                    >
                      <option value="5–10 Years">5–10 Years</option>
                      <option value="11–17 Years">11–17 Years</option>
                      <option value="18–25 Years">18–25 Years</option>
                      <option value="26–35 Years">26–35 Years</option>
                      <option value="36–50 Years">36–50 Years</option>
                      <option value="Above 50 Years">Above 50 Years</option>
                    </select>
                  </div>
                  <div>
                    <label className="input-sublabel">Gender</label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      className="form-input"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  {marathonMode && (
                    <div>
                      <label className="input-sublabel">T-Shirt Size</label>
                      <select
                        value={tshirtSize}
                        onChange={(e) => setTshirtSize(e.target.value)}
                        className="form-input"
                      >
                        <option value="S">S (Small)</option>
                        <option value="M">M (Medium)</option>
                        <option value="L">L (Large)</option>
                        <option value="XL">XL</option>
                        <option value="XXL">XXL</option>
                      </select>
                    </div>
                  )}
                </div>

                <div className="form-row-2 mt-3">
                  <div>
                    <label className="input-sublabel">Emergency Contact Phone (Optional)</label>
                    <input
                      type="tel"
                      placeholder="e.g. +91 90033 27019"
                      value={emergencyContact}
                      onChange={(e) => setEmergencyContact(e.target.value)}
                      className="form-input"
                    />
                  </div>
                  <div>
                    <label className="input-sublabel">School / College / Organization (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. Student, Citizen, Runner..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="form-input"
                    />
                  </div>
                </div>
              </div>

              {errorMsg && <div className="form-error-banner mt-3">{errorMsg}</div>}

              <div className="modal-submit-row">
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full btn-large"
                >
                  <Send size={17} />
                  <span>{loading ? 'Submitting Registration...' : 'Confirm Event Registration'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
