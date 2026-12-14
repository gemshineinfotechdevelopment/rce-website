import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  ClipboardList,
  Sparkles,
  Users,
  CheckSquare,
} from 'lucide-react';
import type { EventFormField, EventFormFieldType } from '../services/api';

interface EventFormBuilderProps {
  registrationEnabled: boolean;
  onToggleRegistration: (enabled: boolean) => void;
  allowGroupCount: boolean;
  onToggleAllowGroupCount: (allow: boolean) => void;
  slotsTotal?: number;
  onChangeSlotsTotal?: (slots: number) => void;
  fields: EventFormField[];
  onChangeFields: (fields: EventFormField[]) => void;
}

const PRESET_TEMPLATES: Record<string, { label: string; fields: Omit<EventFormField, 'id'>[] }> = {
  marathon: {
    label: 'Marathon / Run',
    fields: [
      { key: 'age_category', label: 'Age Category', type: 'select', required: true, options: ['Under 18', '18 - 30', '31 - 45', '45+'] },
      { key: 'tshirt_size', label: 'T-Shirt Size', type: 'select', required: true, options: ['S', 'M', 'L', 'XL', 'XXL'] },
      { key: 'blood_group', label: 'Blood Group', type: 'select', required: false, options: ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'] },
      { key: 'emergency_contact', label: 'Emergency Contact Number', type: 'tel', required: true, placeholder: '10-digit emergency contact' },
    ],
  },
  competition: {
    label: 'School Competition',
    fields: [
      { key: 'school_college', label: 'School / College Name', type: 'text', required: true, placeholder: 'Enter institution name' },
      { key: 'grade_year', label: 'Class / Standard / Year', type: 'text', required: true, placeholder: 'e.g. 10th Std or II Year B.Sc' },
      { key: 'competition_category', label: 'Competition Track', type: 'select', required: true, options: ['Essay Writing', 'Drawing & Art', 'Quiz', 'Elocution / Speech'] },
      { key: 'parent_guardian', label: 'Parent / Teacher Contact', type: 'tel', required: false, placeholder: 'Optional contact number' },
    ],
  },
  workshop: {
    label: 'Workshop / Seminar',
    fields: [
      { key: 'institution_org', label: 'School / College / Organization', type: 'text', required: true, placeholder: 'Where are you from?' },
      { key: 'city_town', label: 'City / Town', type: 'text', required: true, placeholder: 'e.g. Sivakasi' },
      { key: 'expectations', label: 'Topics You Want Covered', type: 'textarea', required: false, placeholder: 'Share any specific questions or topics...' },
    ],
  },
  general: {
    label: 'General Drive',
    fields: [
      { key: 'city_town', label: 'City / Village', type: 'text', required: true, placeholder: 'Enter your area' },
      { key: 'role_preference', label: 'Participating As', type: 'select', required: true, options: ['Student', 'Volunteer', 'Parent / Guardian', 'Well-Wisher'] },
    ],
  },
};

const toFieldKey = (label: string, idx: number): string =>
  label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '') || `field_${idx + 1}`;

export const EventFormBuilder: React.FC<EventFormBuilderProps> = ({
  registrationEnabled,
  onToggleRegistration,
  allowGroupCount,
  onToggleAllowGroupCount,
  slotsTotal,
  onChangeSlotsTotal,
  fields,
  onChangeFields,
}) => {
  const [newLabel, setNewLabel] = useState('');
  const [newType, setNewType] = useState<EventFormFieldType>('text');
  const [newRequired, setNewRequired] = useState(true);
  const [newOptions, setNewOptions] = useState('');
  const [newPlaceholder, setNewPlaceholder] = useState('');

  const handleApplyPreset = (presetKey: string) => {
    const preset = PRESET_TEMPLATES[presetKey];
    if (!preset) return;
    const stamped: EventFormField[] = preset.fields.map((f, i) => ({
      ...f,
      id: `fld-${Date.now()}-${i}`,
    }));
    onChangeFields(stamped);
    if (!registrationEnabled) onToggleRegistration(true);
  };

  const handleAddField = () => {
    const trimmed = newLabel.trim();
    if (!trimmed) return;
    const nextIdx = fields.length;
    const parsedOptions =
      newType === 'select'
        ? newOptions
            .split(',')
            .map((o) => o.trim())
            .filter(Boolean)
        : [];
    const created: EventFormField = {
      id: `fld-${Date.now()}-${nextIdx}`,
      key: toFieldKey(trimmed, nextIdx),
      label: trimmed,
      type: newType,
      required: newRequired,
      placeholder: newPlaceholder.trim() || undefined,
      options: parsedOptions.length > 0 ? parsedOptions : undefined,
    };
    onChangeFields([...fields, created]);
    setNewLabel('');
    setNewOptions('');
    setNewPlaceholder('');
    setNewType('text');
    setNewRequired(true);
  };

  const handleMoveField = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= fields.length) return;
    const next = [...fields];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onChangeFields(next);
  };

  const handleRemoveField = (id: string) => {
    onChangeFields(fields.filter((f) => f.id !== id));
  };

  const handleUpdateField = (id: string, patch: Partial<EventFormField>) => {
    onChangeFields(
      fields.map((f, idx) => {
        if (f.id !== id) return f;
        const updated = { ...f, ...patch };
        if (patch.label !== undefined) {
          updated.key = toFieldKey(patch.label, idx);
        }
        return updated;
      })
    );
  };

  return (
    <div className="efb-card">
      <div className="efb-header">
        <div className="efb-brand">
          <div className="efb-icon-box">
            <ClipboardList size={18} />
          </div>
          <div>
            <h4 className="efb-title">In-Website Registration Form Builder</h4>
            <p className="efb-subtitle">
              Build custom registration columns directly on the website &amp; auto-count members (no Google Form needed)
            </p>
          </div>
        </div>

        <label className="efb-switch-pill">
          <input
            type="checkbox"
            checked={registrationEnabled}
            onChange={(e) => onToggleRegistration(e.target.checked)}
          />
          <span>Enable Website Registration</span>
        </label>
      </div>

      {registrationEnabled && (
        <div className="efb-body">
          {/* Capacity & Group Count Settings */}
          <div className="efb-top-grid">
            {onChangeSlotsTotal && (
              <div className="efb-config-card">
                <label className="efb-config-label">
                  Total Slots / Capacity (0 = Unlimited)
                </label>
                <input
                  type="number"
                  min={0}
                  value={slotsTotal ?? 100}
                  onChange={(e) => onChangeSlotsTotal(Math.max(0, Number(e.target.value) || 0))}
                  className="form-input efb-compact-input"
                />
              </div>
            )}

            <label className="efb-config-card checkbox">
              <input
                type="checkbox"
                checked={allowGroupCount}
                onChange={(e) => onToggleAllowGroupCount(e.target.checked)}
              />
              <div>
                <div className="efb-config-label" style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                  <Users size={14} color="#2563eb" />
                  <span>Allow Group / Family Members Count</span>
                </div>
                <div className="efb-subtitle" style={{ margin: 0 }}>
                  Adds a &ldquo;Number of Members&rdquo; field &amp; totals headcount automatically
                </div>
              </div>
            </label>
          </div>

          {/* Standard Fields Info + Preset Buttons */}
          <div className="efb-preset-strip">
            <span className="efb-preset-info">
              <strong>Standard fields included:</strong> Full Name, Phone Number, Email
            </span>
            <div className="efb-preset-pills">
              <span className="efb-preset-label">
                <Sparkles size={13} /> 1-Click Presets:
              </span>
              {Object.entries(PRESET_TEMPLATES).map(([key, tpl]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleApplyPreset(key)}
                  className="efb-preset-btn"
                >
                  + {tpl.label}
                </button>
              ))}
            </div>
          </div>

          {/* Existing Custom Fields List */}
          {fields.length > 0 && (
            <div className="efb-fields-stack">
              <div className="efb-section-caption">Custom Columns ({fields.length})</div>
              {fields.map((field, idx) => (
                <div key={field.id} className="efb-field-card">
                  <span className="efb-field-num">#{idx + 1}</span>
                  <input
                    type="text"
                    value={field.label}
                    onChange={(e) => handleUpdateField(field.id, { label: e.target.value })}
                    className="form-input efb-compact-input flex-1"
                    style={{ minWidth: 150 }}
                    placeholder="Column Label"
                  />
                  <select
                    value={field.type}
                    onChange={(e) =>
                      handleUpdateField(field.id, { type: e.target.value as EventFormFieldType })
                    }
                    className="form-input efb-compact-input"
                    style={{ width: 'auto', minWidth: 115 }}
                  >
                    <option value="text">Text</option>
                    <option value="number">Number</option>
                    <option value="tel">Phone</option>
                    <option value="email">Email</option>
                    <option value="select">Dropdown</option>
                    <option value="textarea">Long Text</option>
                    <option value="checkbox">Checkbox</option>
                  </select>
                  {field.type === 'select' && (
                    <input
                      type="text"
                      value={(field.options || []).join(', ')}
                      onChange={(e) =>
                        handleUpdateField(field.id, {
                          options: e.target.value
                            .split(',')
                            .map((o) => o.trim())
                            .filter(Boolean),
                        })
                      }
                      className="form-input efb-compact-input flex-1"
                      style={{ minWidth: 160 }}
                      placeholder="Options: S, M, L, XL"
                    />
                  )}
                  <label className="efb-req-toggle">
                    <input
                      type="checkbox"
                      checked={Boolean(field.required)}
                      onChange={(e) => handleUpdateField(field.id, { required: e.target.checked })}
                    />
                    <span>Req</span>
                  </label>
                  <div className="efb-field-controls">
                    <button
                      type="button"
                      onClick={() => handleMoveField(idx, -1)}
                      disabled={idx === 0}
                      className="efb-icon-btn"
                      title="Move up"
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveField(idx, 1)}
                      disabled={idx === fields.length - 1}
                      className="efb-icon-btn"
                      title="Move down"
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveField(field.id)}
                      className="efb-icon-btn danger"
                      title="Remove column"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Add New Custom Field Row */}
          <div className="efb-add-card">
            <div className="efb-add-heading">
              <CheckSquare size={13} />
              <span>Add Custom Column</span>
            </div>
            <div className="efb-add-grid">
              <input
                type="text"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder="Field label (e.g. School Name, T-Shirt Size)"
                className="form-input efb-compact-input"
              />
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as EventFormFieldType)}
                className="form-input efb-compact-input"
              >
                <option value="text">Short Text</option>
                <option value="number">Number</option>
                <option value="tel">Phone</option>
                <option value="email">Email</option>
                <option value="select">Dropdown Options</option>
                <option value="textarea">Multi-line Text</option>
                <option value="checkbox">Checkbox</option>
              </select>
              {newType === 'select' ? (
                <input
                  type="text"
                  value={newOptions}
                  onChange={(e) => setNewOptions(e.target.value)}
                  placeholder="Comma-separated: S, M, L, XL"
                  className="form-input efb-compact-input"
                />
              ) : (
                <input
                  type="text"
                  value={newPlaceholder}
                  onChange={(e) => setNewPlaceholder(e.target.value)}
                  placeholder="Placeholder hint (optional)"
                  className="form-input efb-compact-input"
                />
              )}
              <div className="efb-add-actions">
                <label className="efb-req-toggle">
                  <input
                    type="checkbox"
                    checked={newRequired}
                    onChange={(e) => setNewRequired(e.target.checked)}
                  />
                  <span>Req</span>
                </label>
                <button
                  type="button"
                  onClick={handleAddField}
                  disabled={!newLabel.trim()}
                  className="efb-btn-add"
                >
                  <Plus size={14} />
                  <span>Add</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
