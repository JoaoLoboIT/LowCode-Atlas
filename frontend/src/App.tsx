import { useCallback, useEffect, useState } from 'react';

type HealthResponse = {
  status: 'ok' | 'degraded';
  service: string;
  timestamp: string;
  database: {
    status: 'connected' | 'unavailable';
    name: string;
    responseTimeMs?: number;
  };
};

type RequestState =
  | { status: 'loading' }
  | { status: 'success'; data: HealthResponse }
  | { status: 'error'; message: string };

export function App() {
  const [request, setRequest] = useState<RequestState>({ status: 'loading' });

  const checkHealth = useCallback(async () => {
    setRequest({ status: 'loading' });

    try {
      const response = await fetch('/api/health');
      const data = (await response.json()) as HealthResponse;

      setRequest({ status: 'success', data });
    } catch {
      setRequest({
        status: 'error',
        message: 'Não foi possível alcançar a API local.',
      });
    }
  }, []);

  useEffect(() => {
    void checkHealth();
  }, [checkHealth]);

  const apiConnected = request.status === 'success';
  const databaseConnected =
    request.status === 'success' && request.data.database.status === 'connected';

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="#inicio" aria-label="LowCode Atlas - início">
          <span className="brand-mark" aria-hidden="true">LA</span>
          <span>LowCode Atlas</span>
        </a>
        <span className="environment-badge">Ambiente local</span>
      </header>

      <section className="hero" id="inicio">
        <div className="eyebrow">Primeiro incremento</div>
        <h1>A fundação do catálogo está conectada.</h1>
        <p>
          Esta tela comprova o caminho completo entre a interface, a API e o banco
          NoSQL. Os cadastros serão construídos sobre essa base validada.
        </p>
      </section>

      <section className="status-panel" aria-labelledby="status-title">
        <div className="panel-heading">
          <div>
            <p className="section-kicker">Diagnóstico</p>
            <h2 id="status-title">Estado dos serviços</h2>
          </div>
          <button type="button" onClick={() => void checkHealth()} disabled={request.status === 'loading'}>
            {request.status === 'loading' ? 'Verificando…' : 'Verificar novamente'}
          </button>
        </div>

        <div className="status-grid" aria-live="polite">
          <StatusCard
            title="API Express"
            description="Recebe as solicitações da interface web."
            connected={apiConnected}
            loading={request.status === 'loading'}
            detail={apiConnected ? 'Respondendo em /api/health' : undefined}
          />
          <StatusCard
            title="MongoDB"
            description="Acessado diretamente pelo driver oficial."
            connected={databaseConnected}
            loading={request.status === 'loading'}
            detail={
              databaseConnected && request.status === 'success'
                ? `${request.data.database.name} · ${request.data.database.responseTimeMs ?? 0} ms`
                : undefined
            }
          />
        </div>

        {request.status === 'error' && (
          <p className="error-message" role="alert">{request.message}</p>
        )}
      </section>

      <section className="flow" aria-labelledby="flow-title">
        <p className="section-kicker">Fluxo validado</p>
        <h2 id="flow-title">Da tela ao documento</h2>
        <ol>
          <li><span>1</span> React</li>
          <li><span>2</span> API Express</li>
          <li><span>3</span> Driver mongodb</li>
          <li><span>4</span> MongoDB local</li>
        </ol>
      </section>
    </main>
  );
}

type StatusCardProps = {
  title: string;
  description: string;
  connected: boolean;
  loading: boolean;
  detail: string | undefined;
};

function StatusCard({ title, description, connected, loading, detail }: StatusCardProps) {
  const label = loading ? 'Verificando' : connected ? 'Conectado' : 'Indisponível';

  return (
    <article className="status-card">
      <div className="status-card-heading">
        <h3>{title}</h3>
        <span className={`status-chip ${connected ? 'is-connected' : ''} ${loading ? 'is-loading' : ''}`}>
          <span aria-hidden="true" />
          {label}
        </span>
      </div>
      <p>{description}</p>
      <small>{detail ?? 'Aguardando uma resposta válida.'}</small>
    </article>
  );
}
