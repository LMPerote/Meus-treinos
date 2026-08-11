# Meus Treinos

PWA (aplicativo web instalável) para registrar treinos de academia. Funciona offline,
instala na tela inicial do celular e guarda tudo no próprio aparelho — sem login, sem
servidor, sem internet.

## O que o app faz

- **Catálogo com 300 exercícios**, organizados por região do corpo e por equipamento:
  barra, halteres, polia, máquina, Smith, kettlebell e peso livre/corporal, mais o cardio
  nas quatro máquinas (esteira, bicicleta, escada e elíptico).
- **Monte seus treinos** escolhendo exercícios do catálogo e definindo séries e repetições.
- **Registre cada sessão**: repetições e carga por série na musculação, duração e distância
  no cardio.
- **Acompanhe o progresso**: sequência de semanas seguidas treinando, linha cronológica dos
  últimos 84 dias e histórico completo com os intervalos de descanso entre os treinos.
- **Conta local**: perfil, meta semanal, tema claro/escuro e backup dos dados em `.json`.

## Como usar no celular

Abra o app no navegador e use "Adicionar à tela inicial" (Android) ou
Compartilhar → "Adicionar à Tela de Início" (iPhone). Depois disso ele abre em tela cheia,
como um app comum, e funciona sem internet.

> Os treinos ficam salvos **apenas neste aparelho**. Use `Conta → Exportar backup` de vez em
> quando: é o que permite recuperar tudo ao trocar de celular ou limpar o navegador.

## Rodando localmente

```bash
npm install
npm run dev
```

## Build de produção

```bash
npm run build    # gera dist/ com o service worker do PWA
npm run preview  # serve o build para conferência
```

## Como o código é organizado

```
src/
├── data/
│   ├── types.ts          Tipos base: Exercise, Equipment, MuscleGroup e seus rótulos
│   ├── exercises.ts      Os 300 exercícios do catálogo (ids derivados do nome)
│   └── muscleGroups.ts   Agrupamento em região superior / inferior / outros / cardio
├── lib/
│   ├── ui.ts             Sistema de cores semântico e classes compartilhadas
│   ├── stats.ts          Sequências, contagens e a grade de dias da linha cronológica
│   ├── backup.ts         Exportar, importar e apagar dados
│   └── theme.ts          Tema claro/escuro persistido em localStorage
├── components/           Header, navegação inferior, seletor de exercícios, linha do tempo
├── pages/                Uma tela por rota
├── db.ts                 Esquema do IndexedDB (Dexie), seed e migrações
├── App.tsx               Layout: área rolável + navegação fixa
└── main.tsx              Rotas
```

### Detalhes que valem saber

**Ids de exercício são derivados do nome** (`Supino reto com barra` →
`supino-reto-com-barra`). Antes eram sequenciais, o que fazia inserir um exercício no meio
da lista deslocar todos os ids seguintes e apontar treinos salvos para o exercício errado.
`migrateExerciseIds` em `db.ts` converte bancos antigos; renomear um exercício exige
registrá-lo em `RENAMED_EXERCISES`.

**A semeadura é idempotente.** `ensureSeeded` guarda a promessa em andamento, então chamadas
concorrentes compartilham a mesma execução em vez de disputarem a mesma escrita.

**Consultas reativas são somente leitura.** `useLiveQuery` roda numa transação de leitura,
então nada que grave pode ser chamado ali dentro — o perfil é criado uma vez na inicialização
e lido com `db.profile.get`.

**As cores têm significado fixo** (`src/lib/ui.ts`): azul para ação principal, navegação e
região superior; verde para progresso, sequência e concluir; amarelo para grupos
complementares; vermelho para cardio e ações que apagam dados.
