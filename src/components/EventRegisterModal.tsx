import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  CheckCircle2,
  Calendar,
  MapPin,
  Users,
  Sparkles,
  Loader2,
  ClipboardCheck,
  UserCheck,
  FileSpreadsheet,
} from 'lucide-react';
import type { ClubEvent } from '../services/api';
import { submitProjectRegistration } from '../services/api';

interface EventRegisterModalProps {
  event: ClubEvent | null;
  onClose: () => void;
  onSuccessRegistered?: () => void;
}

export const EventRegisterModal: React.FC<EventRegisterModalProps> = ({
  event,
  onClose,
  onSuccessRegistered,
}) => {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [membersCount, setMembersCount] = useState(1);
  const [customResponses, setCustomResponses] = useState<Record<string, string | boolean>>({});

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedId, setConfirmedId] = useState<string | null>(null);

  useEffect(() => {
    if (event) {
      setFullName('');
      setPhone('');
      setEmail('');
      setMembersCount(1);
      setCustomResponses({});
      setError(null);
      setConfirmedId(null);
    }
  }, [event]);

  if (!event) return null;

  const totalSlots = Number(event.slotsTotal) || 0;
  const bookedSlots = Number(event.slotsBooked) || 0;
  const remainingSlots = totalSlots > 0 ? Math.max(0, totalSlots - bookedSlots) : null;
  const isFull = remainingSlots !== null && remainingSlots <= 0;
  const dynamicFields = Array.isArray(event.formFields) ? event.formFields : [];

  const handleFieldChange = (key: string, value: string | boolean) => {
    setCustomResponses((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || !phone.trim() || !email.trim()) {
      setError('Please enter your Full Name, Phone Number, and Email.');
      return;
    }

    for (const f of dynamicFields) {
      if (f.required) {
        const val = customResponses[f.key];
        if (f.type === 'checkbox') {
          if (!val) {
            setError(`Please check "${f.label}".`);
            return;
          }
        } else if (val === undefined || String(val).trim() === '') {
          setError(`Please fill out "${f.label}".`);
          return;
        }
      }
    }

    setIsSubmitting(true);
    try {
      const res = await submitProjectRegistration({
        registrationType: 'event',
        projectId: event.id,
        eventId: event.id,
        eventTitle: event.title,
        projectTitle: event.title,
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        membersCount: event.allowGroupCount ? Math.max(1, membersCount) : 1,
        customResponses,
      });

      setConfirmedId(res.registrationId || 'RCE-CONFIRMED');
      if (onSuccessRegistered) onSuccessRegistered();
    } catch (err: any) {
      setError(err.message || 'Could not complete registration. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const modalContent = (
    <div
      className="event-reg-modal-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Register for ${event.title}`}
    >
      <div className="event-reg-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Premium Educational Header */}
        <div className="event-reg-hero">
          <div className="event-reg-hero-top">
            <span className="event-reg-badge">
              <Sparkles size={12} />
              <span>RCE Official Event Registration</span>
            </span>
            <button
              type="button"
              onClick={onClose}
              className="event-reg-close"
              aria-label="Close registration modal"
            >
              <X size={18} />
            </button>
          </div>

          <h3 className="event-reg-title">{event.title}</h3>

          <div className="event-reg-meta">
            <span className="event-reg-meta-pill">
              <Calendar size={13} />
              <span>{event.date}</span>
            </span>
            <span className="event-reg-meta-pill">
              <MapPin size={13} />
              <span>{event.location}</span>
            </span>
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
          {confirmedId ? (
            <div className="event-reg-pass-card">
              <div className="event-reg-pass-icon">
                <CheckCircle2 size={38} />
              </div>
              <h4 className="event-reg-pass-heading">Registration Confirmed!</h4>
              <p className="event-reg-pass-sub">
                Thank you, <strong>{fullName}</strong>. Your registration for{' '}
                <strong>{event.title}</strong> is confirmed. Keep your Pass ID for event check-in.
              </p>

              <div className="event-reg-pass-box">
                <div className="event-reg-pass-label">Official Registration Pass ID</div>
                <div className="event-reg-pass-id">{confirmedId}</div>
                {event.allowGroupCount && membersCount > 1 && (
                  <span className="event-reg-pass-members">
                    Registered Members: {membersCount}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                className="event-reg-btn-submit"
              >
                Done
              </button>
            </div>
          ) : isFull ? (
            <div className="event-reg-pass-card">
              <h4 className="event-reg-pass-heading">Registrations Full</h4>
              <p className="event-reg-pass-sub">
                All available slots for <strong>{event.title}</strong> have been booked.
              </p>
              <button type="button" onClick={onClose} className="event-reg-btn-cancel">
                Close
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="event-reg-form">
              {error && <div className="form-error-banner">{error}</div>}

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
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter participant full name"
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
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. +91 98765 43210"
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
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="event-reg-input"
                    />
                  </div>
                </div>
              </div>

              {/* Group / Members Count */}
              {event.allowGroupCount && (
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

              {/* Event-Specific Custom Columns */}
              {dynamicFields.length > 0 && (
                <div className="event-reg-section">
                  <h4 className="event-reg-section-heading">
                    <FileSpreadsheet size={15} />
                    <span>Event Details &amp; Preferences</span>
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
              )}

              <div className="event-reg-footer">
                <button
                  type="button"
                  onClick={onClose}
                  className="event-reg-btn-cancel"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="event-reg-btn-submit"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={16} />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <ClipboardCheck size={16} />
                      <span>Complete Registration</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};
