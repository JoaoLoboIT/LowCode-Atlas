import type { Dashboard } from '../types/application';
import { ApiError } from './applications';

export async function getDashboard(signal?: AbortSignal): Promise<Dashboard> {
  const response = await fetch('/api/dashboard', { signal });
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { error?: string };
    throw new ApiError(body.error ?? 'Não foi possível carregar o dashboard.');
  }
  return response.json() as Promise<Dashboard>;
}
