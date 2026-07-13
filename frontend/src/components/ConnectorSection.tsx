import { useState, type FormEvent } from 'react';

import { ApiError, createConnector } from '../api/applications';
import {
  connectorCategoryOptions,
  environmentTypeOptions,
  findOptionLabel,
  type Application,
  type ConnectorCategory,
  type CreateConnectorPayload,
} from '../types/application';

type ConnectorSectionProps = {
  application: Application;
  onUpdated: (application: Application) => void;
};

const initialConnector: CreateConnectorPayload = {
  name: '',
  category: 'database',
  environmentId: '',
  handlesSensitiveData: false,
  notes: '',
};

export function ConnectorSection({ application, onUpdated }: ConnectorSectionProps) {
  const [connector, setConnector] = useState(initialConnector);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<string | null>(null);
  const connectors = application.connectors ?? [];

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setFields({});
    setNotice(null);

    try {
      const updated = await createConnector(application.id, connector);
      onUpdated(updated);
      setConnector(initialConnector);
      setNotice('Conector adicionado com sucesso.');
    } catch (requestError) {
      if (requestError instanceof ApiError) {
        setError(requestError.message);
        setFields(requestError.fields);
      } else {
        setError('Não foi possível adicionar o conector.');
      }
    } finally {
      setSaving(false);
    }
  }

  function environmentLabel(environmentId: string | null): string {
    if (!environmentId) return 'Compartilhado pela aplicação';
    const environment = application.environments.find((item) => item.id === environmentId);
    return environment
      ? findOptionLabel(environmentTypeOptions, environment.type)
      : 'Ambiente não encontrado';
  }

  return (
    <div className="connectors-workspace">
      <article className="details-panel connectors-panel">
        <div className="section-heading">
          <div>
            <p className="section-kicker">Integrações</p>
            <h2>Conectores e fontes de dados</h2>
          </div>
          <span className="step-badge">{connectors.length} registrados</span>
        </div>

        {connectors.length === 0 ? (
          <div className="compact-empty-state">
            Nenhum conector cadastrado. Registre a primeira integração ao lado.
          </div>
        ) : (
          <div className="connector-list">
            {connectors.map((item) => (
              <div className="connector-card" key={item.id}>
                <div className="connector-card-heading">
                  <div>
                    <strong>{item.name}</strong>
                    <span>{findOptionLabel(connectorCategoryOptions, item.category)}</span>
                  </div>
                  {item.handlesSensitiveData && (
                    <span className="sensitive-badge">Dados sensíveis</span>
                  )}
                </div>
                <p className="connector-scope">{environmentLabel(item.environmentId)}</p>
                {item.notes && <p className="connector-notes">{item.notes}</p>}
              </div>
            ))}
          </div>
        )}
      </article>

      <aside className="details-panel connector-form-panel">
        <p className="section-kicker">Nova integração</p>
        <h2>Adicionar conector</h2>
        <form onSubmit={handleSubmit}>
          <label className={fields.name ? 'has-error' : ''}>
            <span>Nome</span>
            <input
              required
              minLength={2}
              maxLength={100}
              placeholder="Ex.: Dataverse ou SharePoint"
              value={connector.name}
              onChange={(event) => setConnector({ ...connector, name: event.target.value })}
            />
            {fields.name && <small>{fields.name}</small>}
          </label>

          <label className={fields.category ? 'has-error' : ''}>
            <span>Categoria</span>
            <select
              value={connector.category}
              onChange={(event) => setConnector({
                ...connector,
                category: event.target.value as ConnectorCategory,
              })}
            >
              {connectorCategoryOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
            {fields.category && <small>{fields.category}</small>}
          </label>

          <label className={fields.environmentId ? 'has-error' : ''}>
            <span>Escopo</span>
            <select
              value={connector.environmentId}
              onChange={(event) => setConnector({ ...connector, environmentId: event.target.value })}
            >
              <option value="">Compartilhado pela aplicação</option>
              {application.environments.map((environment) => (
                <option key={environment.id} value={environment.id}>
                  Ambiente de {findOptionLabel(environmentTypeOptions, environment.type).toLowerCase()}
                </option>
              ))}
            </select>
            {fields.environmentId && <small>{fields.environmentId}</small>}
          </label>

          <label className="sensitive-field">
            <input
              type="checkbox"
              checked={connector.handlesSensitiveData}
              onChange={(event) => setConnector({
                ...connector,
                handlesSensitiveData: event.target.checked,
              })}
            />
            <span>
              <strong>Trata dados sensíveis</strong>
              <small>Marque quando houver dados pessoais, financeiros ou confidenciais.</small>
            </span>
          </label>

          <label className={fields.notes ? 'has-error' : ''}>
            <span>Observações <em>opcional</em></span>
            <textarea
              rows={3}
              maxLength={300}
              placeholder="Finalidade desta integração"
              value={connector.notes}
              onChange={(event) => setConnector({ ...connector, notes: event.target.value })}
            />
            {fields.notes && <small>{fields.notes}</small>}
          </label>

          {error && <p className="form-error" role="alert">{error}</p>}
          {notice && <p className="inline-success" role="status">{notice}</p>}
          <button className="primary-button" type="submit" disabled={saving}>
            {saving ? 'Adicionando…' : 'Adicionar conector'}
          </button>
        </form>
      </aside>
    </div>
  );
}
