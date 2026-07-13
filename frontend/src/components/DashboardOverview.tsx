import {
  findOptionLabel,
  platformOptions,
  statusOptions,
  type Dashboard,
} from '../types/application';

type DashboardOverviewProps = {
  dashboard: Dashboard | null;
  onSelectApplication: (applicationId: string) => void;
};

export function DashboardOverview({ dashboard, onSelectApplication }: DashboardOverviewProps) {
  if (!dashboard) {
    return <div className="dashboard-loading">Carregando indicadores…</div>;
  }

  const distributionMaximum = Math.max(
    1,
    ...dashboard.byPlatform.map((item) => item.count),
    ...dashboard.byStatus.map((item) => item.count),
  );

  return (
    <section className="dashboard-overview" aria-labelledby="dashboard-title">
      <div className="dashboard-heading">
        <div>
          <p className="section-kicker">Visão executiva</p>
          <h2 id="dashboard-title">Indicadores do catálogo</h2>
        </div>
        <div className="dashboard-mini-metrics">
          <MiniMetric value={dashboard.summary.pendingReviews} label="Revisões pendentes" />
          <MiniMetric value={dashboard.summary.sensitiveConnectors} label="Conectores sensíveis" />
          <MiniMetric value={dashboard.summary.highCriticalityApplications} label="Criticidade alta" />
        </div>
      </div>

      <div className="dashboard-grid">
        <article className="dashboard-panel distribution-panel">
          <h3>Distribuição</h3>
          <p>Plataformas e situações das aplicações.</p>
          <div className="distribution-group">
            {dashboard.byPlatform.map((item) => (
              <DistributionRow
                key={item.key}
                label={findOptionLabel(platformOptions, item.key)}
                value={item.count}
                maximum={distributionMaximum}
              />
            ))}
          </div>
          <div className="distribution-group is-secondary">
            {dashboard.byStatus.map((item) => (
              <DistributionRow
                key={item.key}
                label={findOptionLabel(statusOptions, item.key)}
                value={item.count}
                maximum={distributionMaximum}
              />
            ))}
          </div>
        </article>

        <article className="dashboard-panel attention-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h3>Aplicações que exigem atenção</h3>
              <p>Priorização inicial de governança.</p>
            </div>
            <strong>{dashboard.summary.applicationsNeedingAttention}</strong>
          </div>
          {dashboard.attentionApplications.length === 0 ? (
            <div className="dashboard-empty">Nenhuma pendência identificada.</div>
          ) : (
            <div className="attention-list">
              {dashboard.attentionApplications.map((item) => (
                <button key={item.id} type="button" onClick={() => onSelectApplication(item.id)}>
                  <span className={`attention-level is-${item.level}`} aria-label={`Atenção ${item.level}`} />
                  <span>
                    <strong>{item.name}</strong>
                    <small>{item.reasons.join(' · ')}</small>
                  </span>
                  <span aria-hidden="true">→</span>
                </button>
              ))}
            </div>
          )}
        </article>

        <article className="dashboard-panel connectors-ranking">
          <h3>Conectores mais utilizados</h3>
          <p>Ocorrências nas aplicações cadastradas.</p>
          {dashboard.topConnectors.length === 0 ? (
            <div className="dashboard-empty">Nenhum conector registrado.</div>
          ) : (
            <ol>
              {dashboard.topConnectors.map((item) => (
                <li key={item.name}>
                  <span>{item.name}</span>
                  <strong>{item.count}</strong>
                </li>
              ))}
            </ol>
          )}
        </article>
      </div>
    </section>
  );
}

function MiniMetric({ value, label }: { value: number; label: string }) {
  return <div><strong>{value}</strong><span>{label}</span></div>;
}

function DistributionRow({
  label,
  value,
  maximum,
}: { label: string; value: number; maximum: number }) {
  return (
    <div className="distribution-row">
      <div><span>{label}</span><strong>{value}</strong></div>
      <div className="distribution-track"><span style={{ width: `${(value / maximum) * 100}%` }} /></div>
    </div>
  );
}
