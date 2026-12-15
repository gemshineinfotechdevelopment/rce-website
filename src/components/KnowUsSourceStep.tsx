import React from 'react';
import {
  Users,
  Compass,
  Share2,
  School,
  MessageSquarePlus,
  Check,
  ArrowRight,
} from 'lucide-react';

export interface KnowUsOption {
  id: string;
  label: string;
  icon: React.ReactNode;
  promptLabel: string;
  placeholder: string;
}

export const KNOW_US_OPTIONS: KnowUsOption[] = [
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

interface KnowUsSourceStepProps {
  heardFrom: string;
  sourceDetails: string;
  sourceError: string;
  subtitle?: string;
  ctaLabel?: string;
  onSelectSource: (id: string) => void;
  onChangeDetails: (details: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

/**
 * Shared "How do you know about us?" step with 4 source cards and a required follow-up input.
 */
export const KnowUsSourceStep: React.FC<KnowUsSourceStepProps> = ({
  heardFrom,
  sourceDetails,
  sourceError,
  subtitle = 'Please let us know where you found RCE before filling out your form.',
  ctaLabel = 'Continue to Form',
  onSelectSource,
  onChangeDetails,
  onSubmit,
}) => {
  const selectedSourceOption = KNOW_US_OPTIONS.find((opt) => opt.id === heardFrom);

  return (
    <form onSubmit={onSubmit} className="join-source-step">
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
            {subtitle}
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
        {KNOW_US_OPTIONS.map((opt) => {
          const isSelected = heardFrom === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              className={`source-option-card ${isSelected ? 'active' : ''}`}
              onClick={() => onSelectSource(opt.id)}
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
            onChange={(e) => onChangeDetails(e.target.value)}
            className="form-input"
            autoFocus
          />
        </div>
      )}

      {sourceError && <div className="form-error-banner mt-3">{sourceError}</div>}

      <div className="modal-submit-row mt-4">
        <button type="submit" className="btn-primary w-full btn-large">
          <span>{ctaLabel}</span>
          <ArrowRight size={18} />
        </button>
      </div>
    </form>
  );
};
