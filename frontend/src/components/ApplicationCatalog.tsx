import {
  criticalityOptions,
  findOptionLabel,
  platformOptions,
  statusOptions,
  type Application,
  type ApplicationCriticality,
  type ApplicationFilters,
  type ApplicationPlatform,
  type ApplicationStatus,
  type ApplicationSort,
  type EnvironmentType,
  environmentTypeOptions,
} from '../types/application';

type ApplicationCatalogProps = {
  applications: Application[];
  filters: ApplicationFilters;
  loading: boolean;
  error: string | null;
  onFiltersChange: (filters: ApplicationFilters) => void;
  onSelect: (applicationId: string) => void;
};

export function ApplicationCatalog({
  applications,
  filters,
  loading,
  error,
  onFiltersChange,
  onSelect,
}: ApplicationCatalogProps) {
  const advancedFilterCount = [
    filters.team,
    filters.environment,
    filters.connector,
    filters.criticality,
  ].filter(Boolean).length;
  const hasFilters = Boolean(
    filters.search
    || filters.platform
    || filters.status
    || advancedFilterCount
    || filters.sort !== 'created-desc',
  );

  function clearFilters() {
    onFiltersChange({
      search: '',
      platform: '',
      status: '',
      criticality: '',
      team: '',
      environment: '',
      connector: '',
      sort: 'created-desc',
    });
  }

  return (
    <section className="catalog-panel" aria-labelledby="catalog-title">
      <div className="section-heading catalog-heading">
        <div>
          <p className="section-kicker">Catálogo</p>
          <h2 id="catalog-title">Aplicações registradas</h2>
        </div>
        <strong>{applications.length}</strong>
      </div>

      <div className="filters" role="search">
        <label className="search-field">
          <span className="sr-only">Pesquisar aplicações</span>
          <input
            type="search"
            placeholder="Pesquisar nome, código, equipe ou conector"
            value={filters.search}
            onChange={(event) => onFiltersChange({ ...filters, search: event.target.value })}
          />
        </label>
        <select
          aria-label="Filtrar por plataforma"
          value={filters.platform}
          onChange={(event) =>
            onFiltersChange({ ...filters, platform: event.target.value as '' | ApplicationPlatform })
          }
        >
          <option value="">Todas as plataformas</option>
          {platformOptions.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
        <select
          aria-label="Filtrar por situação"
          value={filters.status}
          onChange={(event) =>
            onFiltersChange({ ...filters, status: event.target.value as '' | ApplicationStatus })
          }
        >
          <option value="">Todas as situações</option>
          {statusOptions.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
        <select
          aria-label="Ordenar aplicações"
          value={filters.sort}
          onChange={(event) =>
            onFiltersChange({ ...filters, sort: event.target.value as ApplicationSort })
          }
        >
          <option value="created-desc">Mais recentes</option>
          <option value="updated-desc">Atualizadas recentemente</option>
          <option value="name-asc">Nome de A a Z</option>
        </select>
      </div>

      <details className="advanced-filters" open={advancedFilterCount > 0 || undefined}>
        <summary>
          Mais filtros
          {advancedFilterCount > 0 && <span>{advancedFilterCount}</span>}
        </summary>
        <div className="advanced-filter-grid">
          <label>
            <span>Equipe</span>
            <input
              placeholder="Ex.: Automação"
              value={filters.team}
              onChange={(event) => onFiltersChange({ ...filters, team: event.target.value })}
            />
          </label>
          <label>
            <span>Ambiente</span>
            <select
              value={filters.environment}
              onChange={(event) => onFiltersChange({
                ...filters,
                environment: event.target.value as '' | EnvironmentType,
              })}
            >
              <option value="">Todos os ambientes</option>
              {environmentTypeOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>
          <label>
            <span>Conector</span>
            <input
              placeholder="Ex.: Dataverse"
              value={filters.connector}
              onChange={(event) => onFiltersChange({ ...filters, connector: event.target.value })}
            />
          </label>
          <label>
            <span>Criticidade</span>
            <select
              value={filters.criticality}
              onChange={(event) => onFiltersChange({
                ...filters,
                criticality: event.target.value as '' | ApplicationCriticality,
              })}
            >
              <option value="">Todas as criticidades</option>
              {criticalityOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>
        </div>
      </details>

      {hasFilters && (
        <button className="clear-filters" type="button" onClick={clearFilters}>
          Limpar filtros
        </button>
      )}

      {loading && <div className="catalog-message">Atualizando catálogo…</div>}
      {error && <div className="catalog-message is-error" role="alert">{error}</div>}
      {!loading && !error && applications.length === 0 && (
        <div className="empty-state">
          <span aria-hidden="true">＋</span>
          <h3>Nenhuma aplicação encontrada</h3>
          <p>Cadastre a primeira aplicação ou ajuste os filtros de pesquisa.</p>
        </div>
      )}

      {!loading && !error && applications.length > 0 && (
        <div className="application-list">
          {applications.map((application) => (
            <article className="application-card" key={application.id}>
              <div className="application-card-topline">
                <span className="application-code">{application.internalCode}</span>
                <span className={`criticality is-${application.criticality}`}>
                  {findOptionLabel(criticalityOptions, application.criticality)}
                </span>
              </div>
              <h3>{application.name}</h3>
              {application.description && <p>{application.description}</p>}
              <dl>
                <div>
                  <dt>Plataforma</dt>
                  <dd>{findOptionLabel(platformOptions, application.platform)}</dd>
                </div>
                <div>
                  <dt>Equipe</dt>
                  <dd>{application.team}</dd>
                </div>
                <div>
                  <dt>Situação</dt>
                  <dd>{findOptionLabel(statusOptions, application.status)}</dd>
                </div>
                <div>
                  <dt>Responsável</dt>
                  <dd>{application.owner ?? 'Não informado'}</dd>
                </div>
              </dl>
              <button
                className="card-action"
                type="button"
                onClick={() => onSelect(application.id)}
              >
                Ver detalhes e ambientes <span aria-hidden="true">→</span>
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
