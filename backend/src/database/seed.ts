import { ObjectId } from 'mongodb';

import type {
  ApplicationCriticality,
  ApplicationPlatform,
  ApplicationStatus,
  ConnectorCategory,
  EnvironmentStatus,
  EnvironmentType,
  GovernanceReviewResult,
} from '../domain/application.ts';
import { getDatabase } from './mongo.ts';
import { ensureDatabaseStructure } from './setup.ts';

type SeedEnvironment = {
  _id: ObjectId;
  type: EnvironmentType;
  url: string | null;
  status: EnvironmentStatus;
  notes?: string;
  createdAt: Date;
};

type SeedConnector = {
  _id: ObjectId;
  key: string;
  name: string;
  category: ConnectorCategory;
  environmentId: ObjectId | null;
  handlesSensitiveData: boolean;
  notes?: string;
  createdAt: Date;
};

type SeedReview = {
  _id: ObjectId;
  reviewedAt: Date;
  reviewer: string;
  result: GovernanceReviewResult;
  nextReviewAt: Date;
  issues: string[];
  notes?: string;
  createdAt: Date;
};

type SeedApplication = {
  _id?: ObjectId;
  internalCode: string;
  name: string;
  description?: string;
  platform: ApplicationPlatform;
  team: string;
  owner: string | null;
  status: ApplicationStatus;
  criticality: ApplicationCriticality;
  environments: SeedEnvironment[];
  connectors: SeedConnector[];
  governanceReviews: SeedReview[];
  createdAt: Date;
  updatedAt: Date;
};

type SeedVersion = {
  applicationId: ObjectId;
  version: string;
  releasedAt: Date;
  createdBy: string;
  summary: string;
  snapshot: {
    internalCode: string;
    name: string;
    platform: ApplicationPlatform;
    team: string;
    owner: string | null;
    status: ApplicationStatus;
    criticality: ApplicationCriticality;
    environments: Array<Pick<SeedEnvironment, '_id' | 'type' | 'status' | 'url'>>;
    connectors: Array<Pick<
      SeedConnector,
      '_id' | 'name' | 'category' | 'environmentId' | 'handlesSensitiveData'
    >>;
    capturedAt: Date;
  };
  createdAt: Date;
};

export type SeedResult = {
  applicationsInserted: number;
  applicationsPreserved: number;
  versionsInserted: number;
};

const at = (calendarDate: string) => new Date(`${calendarDate}T12:00:00.000Z`);
const id = (suffix: string) => new ObjectId(`66000000000000000000${suffix.padStart(4, '0')}`);

const portalDevelopmentId = id('1');
const portalConnectorId = id('2');
const inspectionDevelopmentId = id('11');
const inspectionProductionId = id('12');
const inspectionGeoConnectorId = id('13');
const inspectionDatabaseConnectorId = id('14');
const reimbursementDevelopmentId = id('21');
const reimbursementConnectorId = id('22');
const onboardingStagingId = id('31');
const onboardingConnectorId = id('32');

const demoApplications: SeedApplication[] = [
  {
    internalCode: 'APP-DEMO-01',
    name: 'Portal de Solicitações',
    description: 'Centraliza pedidos internos e acompanha o atendimento pelas equipes responsáveis.',
    platform: 'power-platform',
    team: 'Automação Corporativa',
    owner: 'Marina Costa',
    status: 'production',
    criticality: 'high',
    environments: [{
      _id: portalDevelopmentId,
      type: 'development',
      url: 'http://localhost:8080/portal-solicitacoes',
      status: 'active',
      notes: 'Ambiente fictício usado pela equipe de desenvolvimento.',
      createdAt: at('2026-05-05'),
    }],
    connectors: [{
      _id: portalConnectorId,
      key: 'dataverse',
      name: 'Dataverse',
      category: 'database',
      environmentId: portalDevelopmentId,
      handlesSensitiveData: true,
      notes: 'Armazena solicitações e dados fictícios dos responsáveis.',
      createdAt: at('2026-05-06'),
    }],
    governanceReviews: [{
      _id: id('3'),
      reviewedAt: at('2026-06-10'),
      reviewer: 'Carlos Almeida',
      result: 'action-required',
      nextReviewAt: at('2026-09-10'),
      issues: ['Documentar a finalidade do conector sensível.'],
      notes: 'Revisão inicial com dados inteiramente fictícios.',
      createdAt: at('2026-06-10'),
    }],
    createdAt: at('2026-05-05'),
    updatedAt: at('2026-06-10'),
  },
  {
    internalCode: 'APP-DEMO-02',
    name: 'Gestão de Inspeções de Campo',
    description: 'Registra inspeções operacionais e consolida evidências coletadas em campo.',
    platform: 'sydle-one',
    team: 'Operações Digitais',
    owner: 'Lucas Ferreira',
    status: 'production',
    criticality: 'high',
    environments: [
      {
        _id: inspectionDevelopmentId,
        type: 'development',
        url: 'https://dev.inspecoes.example.test',
        status: 'active',
        notes: 'Ambiente fictício de desenvolvimento.',
        createdAt: at('2026-02-03'),
      },
      {
        _id: inspectionProductionId,
        type: 'production',
        url: 'https://inspecoes.example.test',
        status: 'active',
        notes: 'Endereço reservado exclusivamente para demonstração.',
        createdAt: at('2026-04-18'),
      },
    ],
    connectors: [
      {
        _id: inspectionGeoConnectorId,
        key: 'api de geolocalização',
        name: 'API de Geolocalização',
        category: 'api',
        environmentId: inspectionProductionId,
        handlesSensitiveData: false,
        notes: 'Retorna coordenadas fictícias para o roteiro de demonstração.',
        createdAt: at('2026-04-18'),
      },
      {
        _id: inspectionDatabaseConnectorId,
        key: 'mongodb operacional',
        name: 'MongoDB Operacional',
        category: 'database',
        environmentId: inspectionProductionId,
        handlesSensitiveData: true,
        notes: 'Armazena evidências fictícias com acesso restrito à equipe.',
        createdAt: at('2026-04-18'),
      },
    ],
    governanceReviews: [{
      _id: id('15'),
      reviewedAt: at('2026-06-20'),
      reviewer: 'Renata Nunes',
      result: 'approved-with-notes',
      nextReviewAt: at('2026-12-20'),
      issues: [],
      notes: 'Manter a documentação do conector sensível atualizada.',
      createdAt: at('2026-06-20'),
    }],
    createdAt: at('2026-02-03'),
    updatedAt: at('2026-06-20'),
  },
  {
    internalCode: 'APP-DEMO-03',
    name: 'Aprovação de Reembolsos',
    description: 'Organiza solicitações e aprovações de despesas corporativas fictícias.',
    platform: 'power-platform',
    team: 'Financeiro Digital',
    owner: 'Beatriz Rocha',
    status: 'development',
    criticality: 'medium',
    environments: [{
      _id: reimbursementDevelopmentId,
      type: 'development',
      url: null,
      status: 'active',
      notes: 'Aplicativo ainda em construção.',
      createdAt: at('2026-07-01'),
    }],
    connectors: [{
      _id: reimbursementConnectorId,
      key: 'sharepoint',
      name: 'SharePoint',
      category: 'productivity',
      environmentId: reimbursementDevelopmentId,
      handlesSensitiveData: true,
      createdAt: at('2026-07-02'),
    }],
    governanceReviews: [],
    createdAt: at('2026-07-01'),
    updatedAt: at('2026-07-02'),
  },
  {
    internalCode: 'APP-DEMO-04',
    name: 'Onboarding de Parceiros',
    description: 'Acompanha o cadastro fictício de novos parceiros e seus documentos pendentes.',
    platform: 'outsystems',
    team: 'Experiência de Parceiros',
    owner: null,
    status: 'inactive',
    criticality: 'low',
    environments: [{
      _id: onboardingStagingId,
      type: 'staging',
      url: 'https://homologacao.parceiros.example.test',
      status: 'inactive',
      notes: 'Ambiente fictício preservado para consulta.',
      createdAt: at('2026-01-12'),
    }],
    connectors: [{
      _id: onboardingConnectorId,
      key: 'api de consulta cadastral',
      name: 'API de Consulta Cadastral',
      category: 'api',
      environmentId: onboardingStagingId,
      handlesSensitiveData: false,
      notes: 'Serviço simulado, sem acesso a dados reais.',
      createdAt: at('2026-01-12'),
    }],
    governanceReviews: [{
      _id: id('33'),
      reviewedAt: at('2026-06-30'),
      reviewer: 'Paula Martins',
      result: 'approved',
      nextReviewAt: at('2027-01-15'),
      issues: [],
      notes: 'Aplicação inativa mantida apenas como exemplo histórico.',
      createdAt: at('2026-06-30'),
    }],
    createdAt: at('2026-01-12'),
    updatedAt: at('2026-06-30'),
  },
];

function versionSnapshot(
  application: SeedApplication & { _id: ObjectId },
  options: { firstRelease: boolean; capturedAt: Date },
): SeedVersion['snapshot'] {
  const environments = options.firstRelease
    ? application.environments.filter((item) => item.type === 'development')
    : application.environments;
  const availableEnvironmentIds = new Set(environments.map((item) => item._id.toHexString()));
  const connectors = application.connectors.filter((item) => (
    item.environmentId === null || availableEnvironmentIds.has(item.environmentId.toHexString())
  ));

  return {
    internalCode: application.internalCode,
    name: application.name,
    platform: application.platform,
    team: application.team,
    owner: application.owner,
    status: options.firstRelease ? 'development' : application.status,
    criticality: application.criticality,
    environments: environments.map(({ _id, type, status, url }) => ({ _id, type, status, url })),
    connectors: connectors.map(({
      _id,
      name,
      category,
      environmentId,
      handlesSensitiveData,
    }) => ({ _id, name, category, environmentId, handlesSensitiveData })),
    capturedAt: options.capturedAt,
  };
}

export async function seedDemoData(): Promise<SeedResult> {
  await ensureDatabaseStructure();
  const database = await getDatabase();
  const applications = database.collection<SeedApplication>('applications');
  const versions = database.collection<SeedVersion>('application_versions');
  let applicationsInserted = 0;

  for (const application of demoApplications) {
    const result = await applications.updateOne(
      { internalCode: application.internalCode },
      { $setOnInsert: application },
      { upsert: true },
    );
    applicationsInserted += result.upsertedCount;
  }

  const inspection = await applications.findOne({ internalCode: 'APP-DEMO-02' });
  let versionsInserted = 0;
  if (inspection?._id) {
    const versionDefinitions = [
      {
        version: '1.0.0',
        releasedAt: at('2026-03-01'),
        createdBy: 'Lucas Ferreira',
        summary: 'Primeiro fluxo de inspeção disponível no ambiente de desenvolvimento.',
        firstRelease: true,
      },
      {
        version: '1.1.0',
        releasedAt: at('2026-04-18'),
        createdBy: 'Lucas Ferreira',
        summary: 'Inclusão do ambiente produtivo e dos conectores operacionais fictícios.',
        firstRelease: false,
      },
    ];

    for (const definition of versionDefinitions) {
      const document: SeedVersion = {
        applicationId: inspection._id,
        version: definition.version,
        releasedAt: definition.releasedAt,
        createdBy: definition.createdBy,
        summary: definition.summary,
        snapshot: versionSnapshot(inspection, {
          firstRelease: definition.firstRelease,
          capturedAt: definition.releasedAt,
        }),
        createdAt: definition.releasedAt,
      };
      const result = await versions.updateOne(
        { applicationId: inspection._id, version: definition.version },
        { $setOnInsert: document },
        { upsert: true },
      );
      versionsInserted += result.upsertedCount;
    }
  }

  return {
    applicationsInserted,
    applicationsPreserved: demoApplications.length - applicationsInserted,
    versionsInserted,
  };
}
