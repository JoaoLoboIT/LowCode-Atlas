import { useState, type FormEvent, type ReactNode } from 'react';

import { ApiError, updateApplication } from '../api/applications';
import {
  criticalityOptions,
  findOptionLabel,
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

type ApplicationGeneralDataProps = {
  application: Application;
  onUpdated: (application: Application) => void;
};

function toFormState(application: Application): FormState {
  return {
    internalCode: application.internalCode,
    name: application.name,
    description: application.description ?? '',
    platform: application.platform,
    team: application.team,
    owner: application.owner ?? '',
    status: application.status,
    criticality: application.criticality,
  };
}

export function ApplicationGeneralData({
  application,
  onUpdated,
}: ApplicationGeneralDataProps) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<FormState>(() => toFormState(application));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  function updateField<Key extends keyof FormState>(field: Key, value: FormState[Key]) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  function beginEditing() {
    setForm(toFormState(application));
    setErrors({});
    setNotice(null);
    setEditing(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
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
      const updated = await updateApplication(application.id, payload);
      setForm(toFormState(updated));
      setEditing(false);
      setNotice('Dados principais atualizados com sucesso.');
      onUpdated(updated);
    } catch (error) {
      if (error instanceof ApiError) {
        setErrors({ ...error.fields, form: error.message });
      } else {
        setErrors({ form: 'Não foi possível atualizar a aplicação.' });
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <article className={`details-panel general-data-panel ${editing ? 'is-editing' : ''}`}>
      <div className="section-heading">
        <div>
          <p className="section-kicker">Visão geral</p>
          <h2>Dados da aplicação</h2>
        </div>
        {!editing && (
          <button className="secondary-button" type="button" onClick={beginEditing}>
            Editar dados
          </button>
        )}
      </div>

      {editing ? (
        <form className="application-edit-form" onSubmit={(event) => void handleSubmit(event)} noValidate>
          <div className="field-row">
            <EditField label="Código interno" error={errors.internalCode} htmlFor="edit-internal-code">
              <input
                id="edit-internal-code"
                value={form.internalCode}
                maxLength={30}
                onChange={(event) => updateField('internalCode', event.target.value.toUpperCase())}
              />
            </EditField>
            <EditField label="Criticidade" error={errors.criticality} htmlFor="edit-criticality">
              <select
                id="edit-criticality"
                value={form.criticality}
                onChange={(event) => updateField(
                  'criticality',
                  event.target.value as ApplicationCriticality,
                )}
              >
                {criticalityOptions.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </EditField>
          </div>

          <EditField label="Nome" error={errors.name} htmlFor="edit-name">
            <input
              id="edit-name"
              value={form.name}
              maxLength={100}
              onChange={(event) => updateField('name', event.target.value)}
            />
          </EditField>

          <EditField label="Descrição" error={errors.description} htmlFor="edit-description" optional>
            <textarea
              id="edit-description"
              rows={3}
              maxLength={500}
              value={form.description}
              onChange={(event) => updateField('description', event.target.value)}
            />
          </EditField>

          <div className="field-row">
            <EditField label="Plataforma" error={errors.platform} htmlFor="edit-platform">
              <select
                id="edit-platform"
                value={form.platform}
                onChange={(event) => updateField('platform', event.target.value as ApplicationPlatform)}
              >
                {platformOptions.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </EditField>
            <EditField label="Situação" error={errors.status} htmlFor="edit-status">
              <select
                id="edit-status"
                value={form.status}
                onChange={(event) => updateField('status', event.target.value as ApplicationStatus)}
              >
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </EditField>
          </div>

          <div className="field-row">
            <EditField label="Equipe" error={errors.team} htmlFor="edit-team">
              <input
                id="edit-team"
                value={form.team}
                maxLength={80}
                onChange={(event) => updateField('team', event.target.value)}
              />
            </EditField>
            <EditField
              label="Responsável"
              error={errors.owner}
              htmlFor="edit-owner"
              optional={form.status !== 'production'}
            >
              <input
                id="edit-owner"
                value={form.owner}
                maxLength={100}
                required={form.status === 'production'}
                onChange={(event) => updateField('owner', event.target.value)}
              />
            </EditField>
          </div>

          {errors.form && <p className="form-error" role="alert">{errors.form}</p>}
          <div className="edit-actions">
            <button className="primary-button" type="submit" disabled={saving}>
              {saving ? 'Salvando…' : 'Salvar alterações'}
            </button>
            <button
              className="secondary-button"
              type="button"
              disabled={saving}
              onClick={() => setEditing(false)}
            >
              Cancelar
            </button>
          </div>
        </form>
      ) : (
        <>
          {notice && <p className="inline-success general-data-notice" role="status">{notice}</p>}
          <dl className="details-data">
            <DetailItem label="Plataforma" value={findOptionLabel(platformOptions, application.platform)} />
            <DetailItem label="Equipe" value={application.team} />
            <DetailItem label="Responsável" value={application.owner ?? 'Não informado'} />
            <DetailItem label="Atualizado em" value={formatDate(application.updatedAt)} />
          </dl>
        </>
      )}
    </article>
  );
}

function EditField({
  label,
  error,
  htmlFor,
  optional = false,
  children,
}: {
  label: string;
  error: string | undefined;
  htmlFor: string;
  optional?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={`form-field ${error ? 'has-error' : ''}`}>
      <label htmlFor={htmlFor}>{label}{optional && <span>Opcional</span>}</label>
      {children}
      {error && <small>{error}</small>}
    </div>
  );
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return <div><dt>{label}</dt><dd>{value}</dd></div>;
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(value));
}
