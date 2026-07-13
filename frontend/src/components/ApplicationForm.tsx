import { useState, type FormEvent } from 'react';

import { ApiError, createApplication } from '../api/applications';
import {
  criticalityOptions,
  platformOptions,
  statusOptions,
  type Application,
  type ApplicationCriticality,
  type ApplicationPlatform,
  type ApplicationStatus,
  type CreateApplicationPayload,
} from '../types/application';

type FormState = {
  internalCode: string;
  name: string;
  description: string;
  platform: ApplicationPlatform;
  team: string;
  owner: string;
  status: ApplicationStatus;
  criticality: ApplicationCriticality;
};

const initialState: FormState = {
  internalCode: '',
  name: '',
  description: '',
  platform: 'power-platform',
  team: '',
  owner: '',
  status: 'development',
  criticality: 'medium',
};

type ApplicationFormProps = {
  onCreated: (application: Application) => void;
};

export function ApplicationForm({ onCreated }: ApplicationFormProps) {
  const [form, setForm] = useState<FormState>(initialState);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  function updateField<Key extends keyof FormState>(field: Key, value: FormState[Key]) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setErrors({});

    const payload: CreateApplicationPayload = {
      internalCode: form.internalCode,
      name: form.name,
      ...(form.description.trim() ? { description: form.description } : {}),
      platform: form.platform,
      team: form.team,
      owner: form.owner.trim() || null,
      status: form.status,
      criticality: form.criticality,
    };

    try {
      const application = await createApplication(payload);
      setForm(initialState);
      onCreated(application);
    } catch (error) {
      if (error instanceof ApiError) {
        setErrors({ ...error.fields, form: error.message });
      } else {
        setErrors({ form: 'A API não respondeu. Verifique o ambiente local.' });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="form-panel" aria-labelledby="form-title">
      <div className="section-heading">
        <div>
          <p className="section-kicker">Nova aplicação</p>
          <h2 id="form-title">Adicionar ao catálogo</h2>
        </div>
        <span className="step-badge">Dados básicos</span>
      </div>

      <form onSubmit={(event) => void handleSubmit(event)} noValidate>
        <div className="field-row">
          <FormField label="Código interno" error={errors.internalCode} htmlFor="internalCode">
            <input
              id="internalCode"
              value={form.internalCode}
              onChange={(event) => updateField('internalCode', event.target.value.toUpperCase())}
              placeholder="APP-001"
              maxLength={30}
              required
            />
          </FormField>
          <FormField label="Criticidade" error={errors.criticality} htmlFor="criticality">
            <select
              id="criticality"
              value={form.criticality}
              onChange={(event) =>
                updateField('criticality', event.target.value as ApplicationCriticality)
              }
            >
              {criticalityOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </FormField>
        </div>

        <FormField label="Nome" error={errors.name} htmlFor="name">
          <input
            id="name"
            value={form.name}
            onChange={(event) => updateField('name', event.target.value)}
            placeholder="Ex.: Portal de Solicitações"
            maxLength={100}
            required
          />
        </FormField>

        <FormField label="Descrição" error={errors.description} htmlFor="description" optional>
          <textarea
            id="description"
            value={form.description}
            onChange={(event) => updateField('description', event.target.value)}
            placeholder="Qual problema esta aplicação resolve?"
            maxLength={500}
            rows={3}
          />
        </FormField>

        <div className="field-row">
          <FormField label="Plataforma" error={errors.platform} htmlFor="platform">
            <select
              id="platform"
              value={form.platform}
              onChange={(event) => updateField('platform', event.target.value as ApplicationPlatform)}
            >
              {platformOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </FormField>
          <FormField label="Situação" error={errors.status} htmlFor="status">
            <select
              id="status"
              value={form.status}
              onChange={(event) => updateField('status', event.target.value as ApplicationStatus)}
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </FormField>
        </div>

        <div className="field-row">
          <FormField label="Equipe" error={errors.team} htmlFor="team">
            <input
              id="team"
              value={form.team}
              onChange={(event) => updateField('team', event.target.value)}
              placeholder="Ex.: Automação Corporativa"
              maxLength={80}
              required
            />
          </FormField>
          <FormField
            label="Responsável"
            error={errors.owner}
            htmlFor="owner"
            optional={form.status !== 'production'}
          >
            <input
              id="owner"
              value={form.owner}
              onChange={(event) => updateField('owner', event.target.value)}
              placeholder="Nome da pessoa responsável"
              maxLength={100}
              required={form.status === 'production'}
            />
          </FormField>
        </div>

        {errors.form && <p className="form-error" role="alert">{errors.form}</p>}

        <button className="primary-button" type="submit" disabled={submitting}>
          {submitting ? 'Salvando…' : 'Cadastrar aplicação'}
        </button>
      </form>
    </section>
  );
}

type FormFieldProps = {
  label: string;
  error: string | undefined;
  htmlFor: string;
  optional?: boolean;
  children: React.ReactNode;
};

function FormField({ label, error, htmlFor, optional = false, children }: FormFieldProps) {
  return (
    <div className={`form-field ${error ? 'has-error' : ''}`}>
      <label htmlFor={htmlFor}>
        {label}
        {optional && <span>Opcional</span>}
      </label>
      {children}
      {error && <small>{error}</small>}
    </div>
  );
}
