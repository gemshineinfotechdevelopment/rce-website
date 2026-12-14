import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  CheckCircle2,
  ClipboardCheck,
  Send,
  CalendarCheck2,
  MapPin,
  Users,
  FileSpreadsheet,
  UserCheck,
  Loader2,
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
  const [ageCategory, setAgeCategory] = useState('18–25 Years');
  const [gender, setGender] = useState('Male');
  const [city, setCity] = useState('Sivakasi');
  const [tshirtSize, setTshirtSize] = useState('M');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [notes, setNotes] = useState('');
  const [membersCount, setMembersCount] = useState(1);
  const [customResponses, setCustomResponses] = useState<Record<string, string | boolean>>({});

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successData, setSuccessData] = useState<{
    id: string;
    name: string;
    projectTitle: string;
    membersCount: number;
  } | null>(null);

  useEffect(() => {
    if (!project) return;
    setErrorMsg('');
    setSuccessData(null);
    setMembersCount(1);
    setCustomResponses({});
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
  const dynamicFields = Array.isArray(project.formFields) ? project.formFields : [];
  const hasCustomFields = dynamicFields.length > 0;
  const totalSlots = Number(project.slotsTotal) || 0;
  const bookedSlots = Number(project.slotsBooked) || 0;
  const remainingSlots = totalSlots > 0 ? Math.max(0, totalSlots - bookedSlots) : null;
  const isFull = remainingSlots !== null && remainingSlots <= 0;

  const handleFieldChange = (key: string, value: string | boolean) => {
    setCustomResponses((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!fullName.trim() || !phone.trim() || !email.trim()) {
      setErrorMsg('Please fill in Full Name, Phone Number, and Email Address.');
      return;
    }

    if (hasCustomFields) {
      for (const f of dynamicFields) {
        if (f.required) {
          const val = customResponses[f.key];
          if (f.type === 'checkbox') {
            if (!val) {
              setErrorMsg(`Please check "${f.label}".`);
              return;
            }
          } else if (val === undefined || String(val).trim() === '') {
            setErrorMsg(`Please fill out "${f.label}".`);
            return;
          }
        }
      }
    }

    const finalMembers = project.allowGroupCount ? Math.max(1, membersCount) : 1;
    setLoading(true);
    try {
      const res = await submitProjectRegistration({
        registrationType: 'project',
        projectId: project.id,
        projectTitle: project.title,
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        membersCount: finalMembers,
        customResponses: hasCustomFields ? customResponses : undefined,
        ...(hasCustomFields
          ? {}
          : {
              ageCategory,
              gender,
              city: city.trim() || 'Sivakasi',
              tshirtSize: marathonMode ? tshirtSize : 'Not Applicable',
              emergencyContact: emergencyContact.trim(),
              notes: notes.trim(),
            }),
      });

      setSuccessData({
        id: res.registrationId || 'RCE-REG-100001',
        name: fullName.trim(),
        projectTitle: project.title,
        membersCount: finalMembers,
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
    setMembersCount(1);
    setCustomResponses({});
    setErrorMsg('');
    setSuccessData(null);
    onClose();
  };

  return createPortal(
    <div
      className="event-reg-modal-overlay"
      onClick={resetAndClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Register for ${project.title}`}
    >
      <div className="event-reg-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="event-reg-hero">
          <div className="event-reg-hero-top">
            <span className="event-reg-badge">
              <ClipboardCheck size={12} />
              <span>RCE Official Project Registration</span>
            </span>
            <button
              type="button"
              onClick={resetAndClose}
              className="event-reg-close"
              aria-label="Close registration modal"
            >
              <X size={18} />
            </button>
          </div>

          <h3 className="event-reg-title">{project.title}</h3>

          <div className="event-reg-meta">
            {project.category && (
              <span className="event-reg-meta-pill">
                <CalendarCheck2 size={13} />
                <span>{project.category}</span>
              </span>
            )}
            {project.beneficiaries && (
              <span className="event-reg-meta-pill">
                <MapPin size={13} />
                <span>{project.beneficiaries}</span>
              </span>
            )}
            {remainingSlots !== null && (
              <span className={`event-reg-slots-pill ${isFull ? 'full' : ''}`}>
                <Users size={13} />
                <span>{isFull ? 'Registration Full' : `${remainingSlots} Slots Available`}</span>
              </span>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="event-reg-body">
          {successData ? (
            <div className="event-reg-pass-card">
              <div className="event-reg-pass-icon">
                <CheckCircle2 size={38} />
              </div>
              <h4 className="event-reg-pass-heading">Registration Confirmed!</h4>
              <p className="event-reg-pass-sub">
                Thank you, <strong>{successData.name}</strong>. You are officially registered for{' '}
                <strong>{successData.projectTitle}</strong>. Keep your Pass ID ready for check-in.
              </p>

              <div className="event-reg-pass-box">
                <div className="event-reg-pass-label">Official Registration Pass ID</div>
                <div className="event-reg-pass-id">{successData.id}</div>
                {project.allowGroupCount && successData.membersCount > 1 && (
                  <span className="event-reg-pass-members">
                    Registered Members: {successData.membersCount}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={resetAndClose}
                className="event-reg-btn-submit"
              >
                Done
              </button>
            </div>
          ) : isFull ? (
            <div className="event-reg-pass-card">
              <h4 className="event-reg-pass-heading">Registrations Full</h4>
              <p className="event-reg-pass-sub">
                All available slots for <strong>{project.title}</strong> have been booked.
              </p>
              <button type="button" onClick={resetAndClose} className="event-reg-btn-cancel">
                Close
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="event-reg-form">
              {errorMsg && <div className="form-error-banner">{errorMsg}</div>}

              {/* Standard Participant Details */}
              <div className="event-reg-section">
                <h4 className="event-reg-section-heading">
                  <UserCheck size={15} />
                  <span>Participant Contact Details</span>
                </h4>
                <div className="event-reg-grid-2">
                  <div className="event-reg-field span-2">
                    <label className="event-reg-label">
                      Full Name <span className="event-reg-required">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Karthik Raja"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="event-reg-input"
                    />
                  </div>
                  <div className="event-reg-field">
                    <label className="event-reg-label">
                      Phone / WhatsApp Number <span className="event-reg-required">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. +91 98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="event-reg-input"
                    />
                  </div>
                  <div className="event-reg-field">
                    <label className="event-reg-label">
                      Email Address <span className="event-reg-required">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. karthik@gmail.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="event-reg-input"
                    />
                  </div>
                </div>
              </div>

              {/* Group / Members Count */}
              {project.allowGroupCount && (
                <div className="event-reg-group-card">
                  <div className="event-reg-group-info">
                    <div className="event-reg-group-title">
                      <Users size={15} />
                      <span>Number of Members / Participants</span>
                    </div>
                    <div className="event-reg-group-desc">
                      Registering as a group, school batch, or family? Enter total members.
                    </div>
                  </div>
                  <input
                    type="number"
                    min={1}
                    max={remainingSlots !== null ? Math.min(20, remainingSlots) : 20}
                    value={membersCount}
                    onChange={(e) => setMembersCount(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="event-reg-count-input"
                  />
                </div>
              )}

              {/* Custom Form Builder Columns OR Default Standard Registration Info */}
              {hasCustomFields ? (
                <div className="event-reg-section">
                  <h4 className="event-reg-section-heading">
                    <FileSpreadsheet size={15} />
                    <span>Registration Details &amp; Preferences</span>
                  </h4>
                  <div className="event-reg-grid-2">
                    {dynamicFields.map((field) => {
                      const val = customResponses[field.key];
                      const isWide =
                        field.type === 'textarea' || field.type === 'checkbox' || dynamicFields.length === 1;
                      return (
                        <div
                          key={field.id}
                          className={`event-reg-field ${isWide ? 'span-2' : ''}`}
                        >
                          {field.type === 'checkbox' ? (
                            <label className="event-reg-checkbox-row">
                              <input
                                type="checkbox"
                                checked={Boolean(val)}
                                onChange={(e) => handleFieldChange(field.key, e.target.checked)}
                              />
                              <span className="event-reg-checkbox-text">
                                {field.label}
                                {field.required && <span className="event-reg-required">*</span>}
                              </span>
                            </label>
                          ) : (
                            <>
                              <label className="event-reg-label">
                                {field.label}
                                {field.required && <span className="event-reg-required">*</span>}
                              </label>
                              {field.type === 'select' ? (
                                <select
                                  required={Boolean(field.required)}
                                  value={typeof val === 'string' ? val : ''}
                                  onChange={(e) => handleFieldChange(field.key, e.target.value)}
                                  className="event-reg-input"
                                >
                                  <option value="">Select {field.label}...</option>
                                  {(field.options || []).map((opt) => (
                                    <option key={opt} value={opt}>
                                      {opt}
                                    </option>
                                  ))}
                                </select>
                              ) : field.type === 'textarea' ? (
                                <textarea
                                  required={Boolean(field.required)}
                                  rows={3}
                                  value={typeof val === 'string' ? val : ''}
                                  onChange={(e) => handleFieldChange(field.key, e.target.value)}
                                  placeholder={field.placeholder || `Enter ${field.label}`}
                                  className="event-reg-input"
                                />
                              ) : (
                                <input
                                  type={field.type || 'text'}
                                  required={Boolean(field.required)}
                                  value={typeof val === 'string' ? val : ''}
                                  onChange={(e) => handleFieldChange(field.key, e.target.value)}
                                  placeholder={field.placeholder || `Enter ${field.label}`}
                                  className="event-reg-input"
                                />
                              )}
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="event-reg-section">
                  <h4 className="event-reg-section-heading">
                    <FileSpreadsheet size={15} />
                    <span>Event Category &amp; Info</span>
                  </h4>
                  <div className="event-reg-grid-2">
                    <div className="event-reg-field">
                      <label className="event-reg-label">
                        City / Town <span className="event-reg-required">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Sivakasi"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="event-reg-input"
                      />
                    </div>
                    <div className="event-reg-field">
                      <label className="event-reg-label">
                        Age Category <span className="event-reg-required">*</span>
                      </label>
                      <select
                        value={ageCategory}
                        onChange={(e) => setAgeCategory(e.target.value)}
                        className="event-reg-input"
                      >
                        <option value="5–10 Years">5–10 Years</option>
                        <option value="11–17 Years">11–17 Years</option>
                        <option value="18–25 Years">18–25 Years</option>
                        <option value="26–35 Years">26–35 Years</option>
                        <option value="36–50 Years">36–50 Years</option>
                        <option value="Above 50 Years">Above 50 Years</option>
                      </select>
                    </div>
                    <div className="event-reg-field">
                      <label className="event-reg-label">Gender</label>
                      <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        className="event-reg-input"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    {marathonMode && (
                      <div className="event-reg-field">
                        <label className="event-reg-label">T-Shirt Size</label>
                        <select
                          value={tshirtSize}
                          onChange={(e) => setTshirtSize(e.target.value)}
                          className="event-reg-input"
                        >
                          <option value="S">S (Small)</option>
                          <option value="M">M (Medium)</option>
                          <option value="L">L (Large)</option>
                          <option value="XL">XL</option>
                          <option value="XXL">XXL</option>
                        </select>
                      </div>
                    )}
                    <div className="event-reg-field">
                      <label className="event-reg-label">Emergency Contact Phone</label>
                      <input
                        type="tel"
                        placeholder="e.g. +91 90033 27019"
                        value={emergencyContact}
                        onChange={(e) => setEmergencyContact(e.target.value)}
                        className="event-reg-input"
                      />
                    </div>
                    <div className="event-reg-field">
                      <label className="event-reg-label">School / College / Organization</label>
                      <input
                        type="text"
                        placeholder="e.g. Student, Citizen, Runner..."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="event-reg-input"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="event-reg-footer">
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="event-reg-btn-cancel"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="event-reg-btn-submit"
                >
                  {loading ? (
                    <>
                      <Loader2 size={16} />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      <span>Confirm Registration</span>
                    </>
                  )}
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
