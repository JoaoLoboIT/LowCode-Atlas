import { useEffect, useState, type FormEvent } from 'react';

import { ApiError, createEnvironment, getApplication } from '../api/applications';
import { ConnectorSection } from './ConnectorSection';
import { GovernanceSection } from './GovernanceSection';
import { VersionHistorySection } from './VersionHistorySection';
import {
  criticalityOptions,
  environmentStatusOptions,
  environmentTypeOptions,
  findOptionLabel,
  platformOptions,
  statusOptions,
  type Application,
  type CreateEnvironmentPayload,
  type EnvironmentStatus,
  type EnvironmentType,
} from '../types/application';

type ApplicationDetailsProps = {
  applicationId: string;
  onBack: () => void;
  onChanged: () => void;
};

const initialEnvironment: CreateEnvironmentPayload = {
  type: 'development',
  url: '',
  status: 'active',
  notes: '',
};

export function ApplicationDetails({
  applicationId,
  onBack,
  onChanged,
}: ApplicationDetailsProps) {
  const [application, setApplication] = useState<Application | null>(null);
  const [environment, setEnvironment] = useState(initialEnvironment);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    void getApplication(applicationId, controller.signal)
      .then((loadedApplication) => {
        setApplication(loadedApplication);
        const nextType = environmentTypeOptions.find(
          (option) => !loadedApplication.environments.some((item) => item.type === option.value),
        )?.value;
        if (nextType) setEnvironment({ ...initialEnvironment, type: nextType });
      })
      .catch((requestError: unknown) => {
        if (requestError instanceof DOMException && requestError.name === 'AbortError') return;
        setError('Não foi possível carregar os detalhes da aplicação.');
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [applicationId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setFields({});
    setNotice(null);

    try {
      const updated = await createEnvironment(applicationId, environment);
      setApplication(updated);
      const nextType = environmentTypeOptions.find(
        (option) => !updated.environments.some((item) => item.type === option.value),
      )?.value;
      setEnvironment({ ...initialEnvironment, type: nextType ?? 'development' });
      setNotice('Ambiente adicionado com sucesso.');
      onChanged();
    } catch (requestError) {
      if (requestError instanceof ApiError) {
        setError(requestError.message);
        setFields(requestError.fields);
      } else {
        setError('Não foi possível adicionar o ambiente.');
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="details-message">Carregando detalhes…</div>;
  }

  if (!application) {
    return (
      <div className="details-message is-error">
        <p>{error ?? 'Aplicação não encontrada.'}</p>
        <button className="secondary-button" type="button" onClick={onBack}>Voltar ao catálogo</button>
      </div>
    );
  }

  const registeredTypes = new Set(application.environments.map((item) => item.type));
  const allEnvironmentsRegistered = registeredTypes.size === environmentTypeOptions.length;

  return (
    <section className="details-workspace" aria-labelledby="details-title">
      <button className="back-button" type="button" onClick={onBack}>← Voltar ao catálogo</button>

      <div className="details-header">
        <div>
          <div className="application-card-topline details-topline">
            <span className="application-code">{application.internalCode}</span>
            <span className={`criticality is-${application.criticality}`}>
              Criticidade {findOptionLabel(criticalityOptions, application.criticality).toLowerCase()}
            </span>
          </div>
          <h1 id="details-title">{application.name}</h1>
          <p>{application.description ?? 'Nenhuma descrição informada.'}</p>
        </div>
        <span className="details-status">{findOptionLabel(statusOptions, application.status)}</span>
      </div>

      <div className="details-grid">
        <article className="details-panel">
          <div className="section-heading">
            <div>
              <p className="section-kicker">Visão geral</p>
              <h2>Dados da aplicação</h2>
            </div>
          </div>
          <dl className="details-data">
            <DetailItem label="Plataforma" value={findOptionLabel(platformOptions, application.platform)} />
            <DetailItem label="Equipe" value={application.team} />
            <DetailItem label="Responsável" value={application.owner ?? 'Não informado'} />
            <DetailItem label="Atualizado em" value={formatDate(application.updatedAt)} />
          </dl>
        </article>

        <article className="details-panel environments-panel">
          <div className="section-heading">
            <div>
              <p className="section-kicker">Infraestrutura</p>
              <h2>Ambientes</h2>
            </div>
            <span className="step-badge">{application.environments.length} de 4</span>
          </div>

          {application.environments.length === 0 ? (
            <div className="compact-empty-state">
              Nenhum ambiente cadastrado. Adicione o primeiro ao lado.
            </div>
          ) : (
            <div className="environment-list">
              {application.environments.map((item) => (
                <div className="environment-card" key={item.id}>
                  <div>
                    <strong>{findOptionLabel(environmentTypeOptions, item.type)}</strong>
                    <span className={`environment-state is-${item.status}`}>
                      {findOptionLabel(environmentStatusOptions, item.status)}
                    </span>
                  </div>
                  {item.url ? (
                    <a href={item.url} target="_blank" rel="noreferrer">{item.url}</a>
                  ) : (
                    <span className="muted-value">URL não informada</span>
                  )}
                  {item.notes && <p>{item.notes}</p>}
                </div>
              ))}
            </div>
          )}
        </article>

        <aside className="details-panel environment-form-panel">
          <p className="section-kicker">Novo registro</p>
          <h2>Adicionar ambiente</h2>

          {allEnvironmentsRegistered ? (
            <div className="compact-empty-state">Todos os tipos de ambiente já foram cadastrados.</div>
          ) : (
            <form onSubmit={handleSubmit}>
              <label className={fields.type ? 'has-error' : ''}>
                <span>Tipo</span>
                <select
                  value={environment.type}
                  onChange={(event) => setEnvironment({ ...environment, type: event.target.value as EnvironmentType })}
                >
                  {environmentTypeOptions.map((option) => (
                    <option key={option.value} value={option.value} disabled={registeredTypes.has(option.value)}>
                      {option.label}{registeredTypes.has(option.value) ? ' — já cadastrado' : ''}
                    </option>
                  ))}
                </select>
                {fields.type && <small>{fields.type}</small>}
              </label>

              <label className={fields.status ? 'has-error' : ''}>
                <span>Situação</span>
                <select
                  value={environment.status}
                  onChange={(event) => setEnvironment({ ...environment, status: event.target.value as EnvironmentStatus })}
                >
                  {environmentStatusOptions.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
                {fields.status && <small>{fields.status}</small>}
              </label>

              <label className={fields.url ? 'has-error' : ''}>
                <span>URL <em>opcional</em></span>
                <input
                  type="url"
                  placeholder="https://app.empresa.com"
                  value={environment.url}
                  onChange={(event) => setEnvironment({ ...environment, url: event.target.value })}
                />
                {fields.url && <small>{fields.url}</small>}
              </label>

              <label className={fields.notes ? 'has-error' : ''}>
                <span>Observações <em>opcional</em></span>
                <textarea
                  rows={3}
                  maxLength={300}
                  placeholder="Finalidade ou acesso deste ambiente"
                  value={environment.notes}
                  onChange={(event) => setEnvironment({ ...environment, notes: event.target.value })}
                />
                {fields.notes && <small>{fields.notes}</small>}
              </label>

              {error && <p className="form-error" role="alert">{error}</p>}
              {notice && <p className="inline-success" role="status">{notice}</p>}
              <button className="primary-button" type="submit" disabled={saving}>
                {saving ? 'Adicionando…' : 'Adicionar ambiente'}
              </button>
            </form>
          )}
        </aside>
      </div>

      <ConnectorSection
        application={application}
        onUpdated={(updatedApplication) => {
          setApplication(updatedApplication);
          onChanged();
        }}
      />

      <GovernanceSection
        application={application}
        onUpdated={(updatedApplication) => {
          setApplication(updatedApplication);
          onChanged();
        }}
      />

      <VersionHistorySection application={application} />
    </section>
  );
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(value));
}
