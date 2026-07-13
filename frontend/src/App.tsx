import { useEffect, useState } from 'react';

import { checkApiHealth, listApplications } from './api/applications';
import { getDashboard } from './api/dashboard';
import { ApplicationCatalog } from './components/ApplicationCatalog';
import { ApplicationDetails } from './components/ApplicationDetails';
import { ApplicationForm } from './components/ApplicationForm';
import { DashboardOverview } from './components/DashboardOverview';
import type { Application, ApplicationFilters, Dashboard } from './types/application';

const initialFilters: ApplicationFilters = {
  search: '',
  platform: '',
  status: '',
  criticality: '',
  team: '',
  environment: '',
  connector: '',
  sort: 'created-desc',
};

export function App() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [filters, setFilters] = useState<ApplicationFilters>(initialFilters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [selectedApplicationId, setSelectedApplicationId] = useState<string | null>(null);
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);

  useEffect(() => {
    void checkApiHealth().then(setConnected);
  }, [refreshVersion]);

  useEffect(() => {
    const controller = new AbortController();
    void getDashboard(controller.signal)
      .then(setDashboard)
      .catch((requestError: unknown) => {
        if (requestError instanceof DOMException && requestError.name === 'AbortError') return;
        setDashboard(null);
      });
    return () => controller.abort();
  }, [refreshVersion]);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      setLoading(true);
      setError(null);

      void listApplications(filters, controller.signal)
        .then((loadedApplications) => {
          setApplications(loadedApplications);
          setConnected(true);
        })
        .catch((requestError: unknown) => {
          if (requestError instanceof DOMException && requestError.name === 'AbortError') return;
          setError('Não foi possível carregar o catálogo.');
          setConnected(false);
        })
        .finally(() => setLoading(false));
    }, 200);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [filters, refreshVersion]);

  function handleCreated(application: Application) {
    setFilters(initialFilters);
    setNotice(`${application.name} foi adicionada ao catálogo.`);
    setRefreshVersion((current) => current + 1);
    window.setTimeout(() => setNotice(null), 4500);
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <a
          className="brand"
          href="#inicio"
          aria-label="LowCode Atlas - início"
          onClick={() => setSelectedApplicationId(null)}
        >
          <span className="brand-mark" aria-hidden="true">LA</span>
          <span>LowCode Atlas</span>
        </a>
        <nav aria-label="Navegação principal">
          <a href="#catalogo" onClick={() => setSelectedApplicationId(null)}>Aplicações</a>
          <span className={`connection-badge ${connected ? 'is-connected' : ''}`}>
            <span aria-hidden="true" />
            {connected ? 'Ambiente conectado' : 'Ambiente indisponível'}
          </span>
        </nav>
      </header>

      {selectedApplicationId ? (
        <ApplicationDetails
          applicationId={selectedApplicationId}
          onBack={() => setSelectedApplicationId(null)}
          onChanged={() => setRefreshVersion((current) => current + 1)}
        />
      ) : (
        <>
          <section className="hero" id="inicio">
            <div>
              <p className="eyebrow">Governança low-code</p>
              <h1>Visibilidade para cada aplicação da empresa.</h1>
              <p className="hero-description">
                Registre soluções, identifique responsáveis e encontre rapidamente o que está
                em produção — sem depender de planilhas paralelas.
              </p>
            </div>
            <div className="summary-grid" aria-label="Resumo do catálogo">
              <SummaryCard value={dashboard?.summary.totalApplications ?? 0} label="No catálogo" />
              <SummaryCard value={dashboard?.summary.productionApplications ?? 0} label="Em produção" />
              <SummaryCard
                value={dashboard?.summary.applicationsNeedingAttention ?? 0}
                label="Precisam de atenção"
              />
            </div>
          </section>

          <DashboardOverview
            dashboard={dashboard}
            onSelectApplication={setSelectedApplicationId}
          />

          {notice && <div className="success-notice" role="status">{notice}</div>}

          <div className="workspace" id="catalogo">
            <ApplicationForm onCreated={handleCreated} />
            <ApplicationCatalog
              applications={applications}
              filters={filters}
              loading={loading}
              error={error}
              onFiltersChange={setFilters}
              onSelect={setSelectedApplicationId}
            />
          </div>
        </>
      )}

      <footer>
        <span>LowCode Atlas</span>
        <span>CSI603 · Banco de Dados II</span>
      </footer>
    </main>
  );
}

function SummaryCard({ value, label }: { value: number; label: string }) {
  return (
    <article className="summary-card">
      <strong>{value.toString().padStart(2, '0')}</strong>
      <span>{label}</span>
    </article>
  );
}
