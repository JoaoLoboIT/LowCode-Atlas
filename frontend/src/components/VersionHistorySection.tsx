import { useEffect, useState, type FormEvent } from 'react';

import {
  ApiError,
  createApplicationVersion,
  listApplicationVersions,
} from '../api/applications';
import {
  findOptionLabel,
  platformOptions,
  statusOptions,
  type Application,
  type ApplicationVersion,
  type CreateApplicationVersionPayload,
} from '../types/application';

type VersionHistorySectionProps = { application: Application };

export function VersionHistorySection({ application }: VersionHistorySectionProps) {
  const [versions, setVersions] = useState<ApplicationVersion[]>([]);
  const [form, setForm] = useState<CreateApplicationVersionPayload>(() => initialVersion());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    void listApplicationVersions(application.id, controller.signal)
      .then((loaded) => {
        setVersions(loaded);
        setForm((current) => ({ ...current, version: suggestNextVersion(loaded) }));
      })
      .catch((requestError: unknown) => {
        if (requestError instanceof DOMException && requestError.name === 'AbortError') return;
        setError('Não foi possível carregar o histórico de versões.');
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [application.id]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setFields({});
    setNotice(null);

    try {
      const created = await createApplicationVersion(application.id, form);
      const updated = [created, ...versions];
      setVersions(updated);
      setForm({
        ...initialVersion(),
        version: suggestNextVersion(updated),
      });
      setNotice('Versão registrada com uma fotografia da configuração atual.');
    } catch (requestError) {
      if (requestError instanceof ApiError) {
        setError(requestError.message);
        setFields(requestError.fields);
      } else {
        setError('Não foi possível registrar a versão.');
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="versions-workspace">
      <article className="details-panel versions-panel">
        <div className="section-heading">
          <div>
            <p className="section-kicker">Memória da aplicação</p>
            <h2>Histórico de versões</h2>
          </div>
          <span className="step-badge">{versions.length} versões</span>
        </div>

        {loading && <div className="compact-empty-state">Carregando histórico…</div>}
        {!loading && versions.length === 0 && (
          <div className="compact-empty-state">
            Nenhuma versão registrada. A primeira fotografia preservará a configuração atual.
          </div>
        )}
        {!loading && versions.length > 0 && (
          <div className="version-list">
            {versions.map((item) => (
              <div className="version-card" key={item.id}>
                <div className="version-card-heading">
                  <div>
                    <strong>v{item.version}</strong>
                    <span>{formatDate(item.releasedAt)} · {item.createdBy}</span>
                  </div>
                  <span className="immutable-badge">Fotografia imutável</span>
                </div>
                <p>{item.summary}</p>
                <dl>
                  <div>
                    <dt>Plataforma</dt>
                    <dd>{findOptionLabel(platformOptions, item.snapshot.platform)}</dd>
                  </div>
                  <div>
                    <dt>Situação</dt>
                    <dd>{findOptionLabel(statusOptions, item.snapshot.status)}</dd>
                  </div>
                  <div>
                    <dt>Ambientes</dt>
                    <dd>{item.snapshot.environments.length}</dd>
                  </div>
                  <div>
                    <dt>Conectores</dt>
                    <dd>{item.snapshot.connectors.length}</dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>
        )}
      </article>

      <aside className="details-panel version-form-panel">
        <p className="section-kicker">Nova fotografia</p>
        <h2>Registrar versão</h2>
        <form onSubmit={handleSubmit}>
          <div className="compact-field-row">
            <label className={fields.version ? 'has-error' : ''}>
              <span>Versão</span>
              <input
                required
                pattern="\d+\.\d+\.\d+"
                placeholder="1.0.0"
                value={form.version}
                onChange={(event) => setForm({ ...form, version: event.target.value })}
              />
              {fields.version && <small>{fields.version}</small>}
            </label>
            <label className={fields.releasedAt ? 'has-error' : ''}>
              <span>Data</span>
              <input
                required
                type="date"
                value={form.releasedAt}
                onChange={(event) => setForm({ ...form, releasedAt: event.target.value })}
              />
              {fields.releasedAt && <small>{fields.releasedAt}</small>}
            </label>
          </div>

          <label className={fields.createdBy ? 'has-error' : ''}>
            <span>Responsável</span>
            <input
              required
              minLength={3}
              maxLength={100}
              placeholder="Pessoa responsável pela versão"
              value={form.createdBy}
              onChange={(event) => setForm({ ...form, createdBy: event.target.value })}
            />
            {fields.createdBy && <small>{fields.createdBy}</small>}
          </label>

          <label className={fields.summary ? 'has-error' : ''}>
            <span>Resumo das mudanças</span>
            <textarea
              required
              rows={4}
              minLength={3}
              maxLength={500}
              placeholder="Descreva o que mudou nesta versão"
              value={form.summary}
              onChange={(event) => setForm({ ...form, summary: event.target.value })}
            />
            {fields.summary && <small>{fields.summary}</small>}
          </label>

          <p className="snapshot-hint">
            Ao registrar, ambientes e conectores atuais serão copiados para uma fotografia histórica.
          </p>
          {error && <p className="form-error" role="alert">{error}</p>}
          {notice && <p className="inline-success" role="status">{notice}</p>}
          <button className="primary-button" type="submit" disabled={saving}>
            {saving ? 'Registrando…' : 'Registrar versão'}
          </button>
        </form>
      </aside>
    </div>
  );
}

function initialVersion(): CreateApplicationVersionPayload {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return { version: '1.0.0', releasedAt: `${year}-${month}-${day}`, createdBy: '', summary: '' };
}

function suggestNextVersion(versions: ApplicationVersion[]): string {
  const latest = versions[0]?.version;
  if (!latest) return '1.0.0';
  const parts = latest.split('.').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return '1.0.0';
  return `${parts[0]}.${parts[1]}.${(parts[2] ?? 0) + 1}`;
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' }).format(new Date(value));
}
