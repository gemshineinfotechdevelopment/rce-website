import React, { useState, useEffect } from 'react';
import {
  X,
  CheckCircle2,
  Users,
  Award,
  GraduationCap,
  Briefcase,
  Sparkles,
  Send,
  ArrowRight,
  Compass,
  Share2,
  School,
  MessageSquarePlus,
  Loader2,
  Check,
} from 'lucide-react';
import { submitJoinApplication, type ProjectItem } from '../services/api';

interface JoinModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultRole?: string;
  projects?: ProjectItem[];
  onSuccessRegistered?: () => void;
}

type JoinStep = 'preparing' | 'source' | 'form';

const WORK_WITH_US_ROLES = new Set([
  'Volunteer',
  'Member',
  'Youth & Student',
  'Mentor / Professional',
]);

export const JoinModal: React.FC<JoinModalProps> = ({
  isOpen,
  onClose,
  defaultRole = 'Volunteer',
  projects: _projects = [],
  onSuccessRegistered,
}) => {
  const isWorkWithUs = WORK_WITH_US_ROLES.has(defaultRole || 'Volunteer');

  const [step, setStep] = useState<JoinStep>('preparing');
  const [heardFrom, setHeardFrom] = useState('');
  const [sourceDetails, setSourceDetails] = useState('');
  const [sourceError, setSourceError] = useState('');

  const [roleType, setRoleType] = useState(defaultRole || 'Volunteer');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [occupation, setOccupation] = useState('Working Professional');
  const [organization, setOrganization] = useState('');
  const [bloodGroup, setBloodGroup] = useState('O+ Positive');
  const [emergencyContact, setEmergencyContact] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successData, setSuccessData] = useState<{ id: string; name: string } | null>(null);

  useEffect(() => {
    if (defaultRole) {
      setRoleType(defaultRole);
    }
  }, [defaultRole, isOpen]);

  // Show "How do you know us?" only when someone expresses interest to work/volunteer with RCE
  useEffect(() => {
    if (!isOpen) return;
    setSuccessData(null);
    setErrorMsg('');
    setSourceError('');

    if (!isWorkWithUs) {
      setStep('form');
      return;
    }

    setStep('preparing');
    const timer = window.setTimeout(() => {
      setStep('source');
    }, 700);

    return () => window.clearTimeout(timer);
  }, [isOpen, isWorkWithUs]);

  if (!isOpen) return null;

  const knowUsOptions = [
    {
      id: 'Social Media',
      label: 'Social Media',
      icon: <Share2 size={17} />,
      promptLabel: 'Which Social Media platform or page? *',
      placeholder: 'e.g. Instagram reel, YouTube video, Facebook, WhatsApp...',
    },
    {
      id: 'Friends / Family',
      label: 'Friends / Family',
      icon: <Users size={17} />,
      promptLabel: 'Who told you about RCE? (Friends / Family) *',
      placeholder: "e.g. Friend's name, family member, or RCE volunteer...",
    },
    {
      id: 'School / College / Event',
      label: 'School / College / Event',
      icon: <School size={17} />,
      promptLabel: 'Which School, College, or RCE Event? *',
      placeholder: 'e.g. White Marathon 2026, campus drive, school program...',
    },
    {
      id: 'Other',
      label: 'Other',
      icon: <MessageSquarePlus size={17} />,
      promptLabel: 'Please tell us how you found RCE *',
      placeholder: 'e.g. Google search, newspaper, poster, community notice...',
    },
  ];

  const selectedSourceOption = knowUsOptions.find((opt) => opt.id === heardFrom);

  const roleOptions = [
    {
      id: 'Volunteer',
      title: 'Volunteer',
      desc: 'Join weekend ground drives, distribution, tree plantation & community work',
      icon: <Users size={20} color="#1d4ed8" />,
    },
    {
      id: 'Member',
      title: 'Active Member',
      desc: 'Core team organizing, project coordination & community leadership',
      icon: <Award size={20} color="#1e3a8a" />,
    },
    {
      id: 'Youth & Student',
      title: 'Youth & Student',
      desc: 'Campus initiatives, school mentorship drives and student volunteering',
      icon: <GraduationCap size={20} color="#2563eb" />,
    },
    {
      id: 'Mentor / Professional',
      title: 'Mentor / Professional',
      desc: 'Career guidance, medical/legal advice, training, or CSR collaboration',
      icon: <Briefcase size={20} color="#0284c7" />,
    },
  ];

  const resolvedHeardFrom =
    heardFrom && sourceDetails.trim()
      ? `${heardFrom} — ${sourceDetails.trim()}`
      : heardFrom;

  const handleProceedFromSource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!heardFrom) {
      setSourceError('Please select one option to continue to the registration form.');
      return;
    }
    if (!sourceDetails.trim()) {
      setSourceError('Please fill in the text box below before continuing.');
      return;
    }
    setSourceError('');
    setStep('form');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      setErrorMsg('Please enter your full name, email, and contact number.');
      return;
    }

    setLoading(true);
    try {
      const res = await submitJoinApplication({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        roleType,
        department: organization.trim() || occupation,
        collegeId: 'N/A',
        yearOfStudy: 'N/A',
        bloodGroup,
        emergencyContact: emergencyContact.trim() || 'Not provided',
        city: city.trim() || 'Chennai / TN',
        occupation: occupation || 'General Citizen',
        skills: 'General Volunteering & Community Drives',
        availability: 'Flexible / Weekends',
        preferredDomain: 'General Community Service',
        heardFrom: resolvedHeardFrom || 'Not specified',
        message: '',
      });

      setSuccessData({
        id: res.applicationId || 'RCE-VOL-849201',
        name: fullName,
      });

      if (onSuccessRegistered) onSuccessRegistered();
    } catch (err: any) {
      setErrorMsg(err.message || 'Something went wrong. Please check backend connection.');
    } finally {
      setLoading(false);
    }
  };

  const resetAndClose = () => {
    setSuccessData(null);
    setErrorMsg('');
    setSourceError('');
    setHeardFrom('');
    setSourceDetails('');
    setStep('preparing');
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={resetAndClose}>
      <div className="modal-content modal-join" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="modal-header">
          <div>
            <span className="section-tag gold">
              <Sparkles size={12} color="#2563eb" />
              Join RCE Movement
            </span>
            <h2 className="modal-title">Become Part of the Family</h2>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={resetAndClose}
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="modal-body">
          {successData ? (
            <div className="join-success-card">
              <div className="success-icon-wrap">
                <CheckCircle2 size={54} color="#1d4ed8" />
              </div>
              <h3 className="success-heading">Welcome to the Family, {successData.name}!</h3>
              <p className="success-text">
                Your application has been received and verified. Our volunteer coordinator will reach out to welcome you to the team.
              </p>

              <div className="app-id-pill">
                <span>Member Registration ID:</span>
                <strong>{successData.id}</strong>
              </div>

              <div className="success-actions">
                <a
                  href="https://chat.whatsapp.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary w-full"
                >
                  Join Volunteer WhatsApp Group
                </a>
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="btn-outline w-full mt-2"
                >
                  Done
                </button>
              </div>
            </div>
          ) : step === 'preparing' ? (
            <div className="join-preparing-box">
              <div className="join-preparing-spinner">
                <Loader2 size={28} className="animate-spin text-blue-600" />
              </div>
              <h3 className="join-preparing-title">Welcome to Right Club for Education!</h3>
              <p className="join-preparing-subtitle">
                Preparing your volunteer &amp; membership onboarding...
              </p>
            </div>
          ) : step === 'source' ? (
            <form onSubmit={handleProceedFromSource} className="join-source-step">
              <div
                className="join-source-header"
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '14px',
                  padding: '16px',
                  background: 'linear-gradient(135deg, #eff6ff 0%, #f8fafc 100%)',
                  border: '1.5px solid #bfdbfe',
                  borderRadius: '16px',
                  marginBottom: '18px',
                }}
              >
                <div
                  className="join-source-icon-badge"
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '12px',
                    background: '#ffffff',
                    border: '1.5px solid #bfdbfe',
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Compass size={22} className="text-blue-700" />
                </div>
                <div>
                  <span
                    className="join-step-pill"
                    style={{
                      display: 'inline-block',
                      fontSize: '0.68rem',
                      fontWeight: 800,
                      textTransform: 'uppercase',
                      letterSpacing: '0.08em',
                      color: '#1d4ed8',
                      background: '#dbeafe',
                      padding: '2px 9px',
                      borderRadius: '9999px',
                      marginBottom: '5px',
                    }}
                  >
                    Quick Question (Step 1 of 2)
                  </span>
                  <h3
                    className="join-source-title"
                    style={{
                      fontSize: '1.2rem',
                      fontWeight: 800,
                      color: '#0f172a',
                      marginBottom: '3px',
                    }}
                  >
                    How do you know about us?
                  </h3>
                  <p
                    className="join-source-desc"
                    style={{
                      fontSize: '0.85rem',
                      color: '#475569',
                      lineHeight: 1.45,
                    }}
                  >
                    Please let us know where you found RCE before filling out your application form.
                  </p>
                </div>
              </div>

              <div
                className="source-options-grid"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: '10px',
                }}
              >
                {knowUsOptions.map((opt) => {
                  const isSelected = heardFrom === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      className={`source-option-card ${isSelected ? 'active' : ''}`}
                      onClick={() => {
                        if (heardFrom !== opt.id) {
                          setSourceDetails('');
                        }
                        setHeardFrom(opt.id);
                        setSourceError('');
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        width: '100%',
                        padding: '12px 14px',
                        border: isSelected ? '1.5px solid #1d4ed8' : '1.5px solid #cbd5e1',
                        borderRadius: '12px',
                        background: isSelected ? '#eff6ff' : '#ffffff',
                        color: '#1e293b',
                        textAlign: 'left',
                        cursor: 'pointer',
                        boxShadow: isSelected ? '0 4px 12px rgba(37, 99, 235, 0.14)' : 'none',
                      }}
                    >
                      <span
                        className="source-opt-icon"
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '9px',
                          background: isSelected ? '#2563eb' : '#f1f5f9',
                          color: isSelected ? '#ffffff' : '#1d4ed8',
                          display: 'grid',
                          placeItems: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {opt.icon}
                      </span>
                      <span
                        className="source-opt-label"
                        style={{
                          fontSize: '0.88rem',
                          fontWeight: 700,
                          color: '#0f172a',
                          flex: 1,
                        }}
                      >
                        {opt.label}
                      </span>
                      {isSelected && (
                        <span
                          className="source-opt-check"
                          style={{
                            width: '22px',
                            height: '22px',
                            borderRadius: '9999px',
                            background: '#1d4ed8',
                            color: '#ffffff',
                            display: 'grid',
                            placeItems: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <Check size={14} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedSourceOption && (
                <div className="mt-4 animate-slideDown">
                  <label className="input-sublabel">{selectedSourceOption.promptLabel}</label>
                  <input
                    key={selectedSourceOption.id}
                    type="text"
                    placeholder={selectedSourceOption.placeholder}
                    value={sourceDetails}
                    onChange={(e) => {
                      setSourceDetails(e.target.value);
                      setSourceError('');
                    }}
                    className="form-input"
                    autoFocus
                  />
                </div>
              )}

              {sourceError && <div className="form-error-banner mt-3">{sourceError}</div>}

              <div className="modal-submit-row mt-4">
                <button
                  type="submit"
                  className="btn-primary w-full btn-large"
                >
                  <span>Continue to Application Form</span>
                  <ArrowRight size={18} />
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSubmit} className="join-form">
              {/* Selected Source Summary Pill (only for work-with-us registrations) */}
              {isWorkWithUs && resolvedHeardFrom && (
                <div className="source-badge-bar">
                  <div className="flex items-center gap-2 text-xs text-slate-700">
                    <Compass size={14} className="text-blue-600 flex-shrink-0" />
                    <span>
                      How you know us: <strong>{resolvedHeardFrom}</strong>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep('source')}
                    className="source-change-btn"
                  >
                    Change
                  </button>
                </div>
              )}

              {/* Role Selector Cards */}
              <div className="form-group">
                <label className="form-label">1. Choose How You Wish to Contribute</label>
                <div className="role-selector-grid">
                  {roleOptions.map((opt) => (
                    <div
                      key={opt.id}
                      className={`role-option-card ${roleType === opt.id ? 'active' : ''}`}
                      onClick={() => setRoleType(opt.id)}
                    >
                      <div className="role-icon-box">{opt.icon}</div>
                      <div className="role-text-box">
                        <span className="role-title">{opt.title}</span>
                        <span className="role-desc">{opt.desc}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Personal Details */}
              <div className="form-group">
                <label className="form-label">2. Personal &amp; Contact Details</label>
                <div className="form-row-2">
                  <div>
                    <label className="input-sublabel">Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Anand Kumar"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="form-input"
                    />
                  </div>
                  <div>
                    <label className="input-sublabel">Phone Number / WhatsApp *</label>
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
                      placeholder="e.g. anand@gmail.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="form-input"
                    />
                  </div>
                  <div>
                    <label className="input-sublabel">City / Town</label>
                    <input
                      type="text"
                      placeholder="e.g. Chennai, Coimbatore, etc."
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="form-input"
                    />
                  </div>
                </div>
              </div>

              {/* Profile & Background (Universal for All Citizens) */}
              <div className="form-group">
                <label className="form-label">3. Profile &amp; Background</label>
                <div className="form-row-2">
                  <div>
                    <label className="input-sublabel">Occupation / Profile</label>
                    <select
                      value={occupation}
                      onChange={(e) => setOccupation(e.target.value)}
                      className="form-input"
                    >
                      <option value="Working Professional">Working Professional</option>
                      <option value="College Student">College Student</option>
                      <option value="School Student">School Student</option>
                      <option value="Business / Self-Employed">Business / Self-Employed</option>
                      <option value="Homemaker">Homemaker</option>
                      <option value="Retired / Senior Citizen">Retired / Senior Citizen</option>
                      <option value="Social Worker / Freelancer">Social Worker / Freelancer</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="input-sublabel">Company / College / Workplace (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. TCS, Anna Univ, Self-Employed, etc."
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="form-row-2 mt-3">
                  <div>
                    <label className="input-sublabel">Blood Group (Optional)</label>
                    <select
                      value={bloodGroup}
                      onChange={(e) => setBloodGroup(e.target.value)}
                      className="form-input"
                    >
                      <option value="O+ Positive">O+ Positive</option>
                      <option value="A+ Positive">A+ Positive</option>
                      <option value="B+ Positive">B+ Positive</option>
                      <option value="AB+ Positive">AB+ Positive</option>
                      <option value="O- Negative">O- Negative</option>
                      <option value="A- Negative">A- Negative</option>
                      <option value="B- Negative">B- Negative</option>
                      <option value="AB- Negative">AB- Negative</option>
                      <option value="Not Sure">Not Sure / Prefer not to say</option>
                    </select>
                  </div>
                  <div>
                    <label className="input-sublabel">Emergency Contact Phone (Optional)</label>
                    <input
                      type="tel"
                      placeholder="e.g. +91 94441 55667 (Family / Friend)"
                      value={emergencyContact}
                      onChange={(e) => setEmergencyContact(e.target.value)}
                      className="form-input"
                    />
                  </div>
                </div>
              </div>

              {errorMsg && <div className="form-error-banner">{errorMsg}</div>}

              {/* Submit CTA */}
              <div className="modal-submit-row">
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-secondary w-full btn-large"
                >
                  <Send size={18} />
                  <span>{loading ? 'Submitting Application...' : 'Submit Application & Join'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
