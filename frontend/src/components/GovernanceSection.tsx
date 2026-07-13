import { useState, type FormEvent } from 'react';

import { ApiError, createGovernanceReview } from '../api/applications';
import {
  findOptionLabel,
  governanceReviewResultOptions,
  type Application,
  type CreateGovernanceReviewPayload,
  type GovernanceReviewResult,
} from '../types/application';

type GovernanceSectionProps = {
  application: Application;
  onUpdated: (application: Application) => void;
};

export function GovernanceSection({ application, onUpdated }: GovernanceSectionProps) {
  const [review, setReview] = useState<CreateGovernanceReviewPayload>(createInitialReview);
  const [issuesText, setIssuesText] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<string | null>(null);
  const reviews = application.governanceReviews ?? [];
  const latestReview = reviews[0];

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setFields({});
    setNotice(null);

    try {
      const updated = await createGovernanceReview(application.id, {
        ...review,
        issues: issuesText
          .split('\n')
          .map((issue) => issue.trim())
          .filter(Boolean),
      });
      onUpdated(updated);
      setReview(createInitialReview());
      setIssuesText('');
      setNotice('Revisão registrada com sucesso.');
    } catch (requestError) {
      if (requestError instanceof ApiError) {
        setError(requestError.message);
        setFields(requestError.fields);
      } else {
        setError('Não foi possível registrar a revisão.');
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="governance-workspace">
      <article className="details-panel governance-panel">
        <div className="section-heading">
          <div>
            <p className="section-kicker">Acompanhamento</p>
            <h2>Revisões de governança</h2>
          </div>
          <span className="step-badge">{reviews.length} registradas</span>
        </div>

        {latestReview && (
          <div className={`governance-summary ${latestReview.isOverdue ? 'is-overdue' : ''}`}>
            <div>
              <span>Último resultado</span>
              <strong>{findOptionLabel(governanceReviewResultOptions, latestReview.result)}</strong>
            </div>
            <div>
              <span>Próxima revisão</span>
              <strong>{formatDate(latestReview.nextReviewAt)}</strong>
            </div>
            {latestReview.isOverdue && <span className="overdue-badge">Revisão vencida</span>}
          </div>
        )}

        {reviews.length === 0 ? (
          <div className="compact-empty-state">
            Nenhuma revisão registrada. Use o formulário para criar o primeiro acompanhamento.
          </div>
        ) : (
          <div className="review-list">
            {reviews.map((item) => (
              <div className="review-card" key={item.id}>
                <div className="review-card-heading">
                  <div>
                    <strong>{formatDate(item.reviewedAt)}</strong>
                    <span>por {item.reviewer}</span>
                  </div>
                  <span className={`review-result is-${item.result}`}>
                    {findOptionLabel(governanceReviewResultOptions, item.result)}
                  </span>
                </div>
                {item.issues.length > 0 && (
                  <ul>
                    {item.issues.map((issue) => <li key={issue}>{issue}</li>)}
                  </ul>
                )}
                {item.notes && <p>{item.notes}</p>}
              </div>
            ))}
          </div>
        )}
      </article>

      <aside className="details-panel governance-form-panel">
        <p className="section-kicker">Novo acompanhamento</p>
        <h2>Registrar revisão</h2>
        <form onSubmit={handleSubmit}>
          <div className="compact-field-row">
            <label className={fields.reviewedAt ? 'has-error' : ''}>
              <span>Data da revisão</span>
              <input
                type="date"
                required
                value={review.reviewedAt}
                onChange={(event) => setReview({ ...review, reviewedAt: event.target.value })}
              />
              {fields.reviewedAt && <small>{fields.reviewedAt}</small>}
            </label>
            <label className={fields.nextReviewAt ? 'has-error' : ''}>
              <span>Próxima revisão</span>
              <input
                type="date"
                required
                value={review.nextReviewAt}
                onChange={(event) => setReview({ ...review, nextReviewAt: event.target.value })}
              />
              {fields.nextReviewAt && <small>{fields.nextReviewAt}</small>}
            </label>
          </div>

          <label className={fields.reviewer ? 'has-error' : ''}>
            <span>Responsável pela revisão</span>
            <input
              required
              minLength={3}
              maxLength={100}
              placeholder="Nome da pessoa revisora"
              value={review.reviewer}
              onChange={(event) => setReview({ ...review, reviewer: event.target.value })}
            />
            {fields.reviewer && <small>{fields.reviewer}</small>}
          </label>

          <label className={fields.result ? 'has-error' : ''}>
            <span>Resultado</span>
            <select
              value={review.result}
              onChange={(event) => setReview({
                ...review,
                result: event.target.value as GovernanceReviewResult,
              })}
            >
              {governanceReviewResultOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
            {fields.result && <small>{fields.result}</small>}
          </label>

          <label className={fields.issues ? 'has-error' : ''}>
            <span>Problemas encontrados <em>um por linha</em></span>
            <textarea
              rows={3}
              placeholder="Ex.: Documentar a finalidade do conector sensível"
              value={issuesText}
              onChange={(event) => setIssuesText(event.target.value)}
            />
            {fields.issues && <small>{fields.issues}</small>}
          </label>

          <label className={fields.notes ? 'has-error' : ''}>
            <span>Observações <em>opcional</em></span>
            <textarea
              rows={3}
              maxLength={500}
              placeholder="Resumo e decisões da revisão"
              value={review.notes}
              onChange={(event) => setReview({ ...review, notes: event.target.value })}
            />
            {fields.notes && <small>{fields.notes}</small>}
          </label>

          {error && <p className="form-error" role="alert">{error}</p>}
          {notice && <p className="inline-success" role="status">{notice}</p>}
          <button className="primary-button" type="submit" disabled={saving}>
            {saving ? 'Registrando…' : 'Registrar revisão'}
          </button>
        </form>
      </aside>
    </div>
  );
}

function createInitialReview(): CreateGovernanceReviewPayload {
  const reviewedAt = new Date();
  const nextReviewAt = new Date(reviewedAt);
  nextReviewAt.setDate(nextReviewAt.getDate() + 90);

  return {
    reviewedAt: formatInputDate(reviewedAt),
    reviewer: '',
    result: 'approved',
    nextReviewAt: formatInputDate(nextReviewAt),
    issues: [],
    notes: '',
  };
}

function formatInputDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' }).format(new Date(value));
}
