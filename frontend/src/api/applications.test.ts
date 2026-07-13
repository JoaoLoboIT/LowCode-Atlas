import { describe, expect, it } from 'vitest';

import { buildApplicationQuery } from './applications';

describe('consulta do catálogo', () => {
  it('envia filtros preenchidos, remove espaços e preserva a ordenação', () => {
    const query = new URLSearchParams(buildApplicationQuery({
      search: '  portal  ',
      platform: 'power-platform',
      status: 'production',
      criticality: 'high',
      team: '  Automação  ',
      environment: 'development',
      connector: '  Dataverse  ',
      sort: 'name-asc',
    }));

    expect(Object.fromEntries(query)).toEqual({
      search: 'portal',
      platform: 'power-platform',
      status: 'production',
      criticality: 'high',
      team: 'Automação',
      environment: 'development',
      connector: 'Dataverse',
      sort: 'name-asc',
    });
  });

  it('omite filtros vazios e sempre informa a ordenação', () => {
    const query = new URLSearchParams(buildApplicationQuery({
      search: '  ',
      platform: '',
      status: '',
      criticality: '',
      team: '',
      environment: '',
      connector: '',
      sort: 'created-desc',
    }));

    expect(Object.fromEntries(query)).toEqual({ sort: 'created-desc' });
  });
});
