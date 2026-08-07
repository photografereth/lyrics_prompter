# Lyrics Prompter - Escopo do Projeto

## Objetivo
Projeto open source do FM LAB: agente especializado em criação de letras musicais em português, com interface de chat e editor estruturado, gerando output alinhado campo a campo com o Custom Mode do Suno AI (v5/v5.5).

## Comandos de Desenvolvimento

### Comandos de Lint/Typecheck
```bash
npm run lint
npm run type-check
```

### Comandos de Teste
```bash
npm test
npm run test:watch
npm run test:coverage
```

### Comandos de Build
```bash
npm run build
npm start
npm run dev
```

## Diretrizes de Segurança

### O que É Permitido
- Criação de letras musicais originais em português
- Análise e sugestões de estruturas líricas
- Formatação de letras para plataformas de IA musical
- Ferramentas de edição e refinamento de letras
- Análise de métricas poéticas (rimas, métrica, etc.)
- Sugestões de temas e estilos musicais

### O que NÃO É Permitido
- Reprodução de letras protegidas por direitos autorais
- Criação de conteúdo ofensivo, discriminatório ou ilegal
- Plágio ou cópia de obras existentes
- Conteúdo que promova violência ou ódio
- Uso de dados pessoais não autorizados

### Segurança Técnica
- Chaves de API ficam APENAS no servidor (`OPENAI_API_KEY`, sem prefixo `NEXT_PUBLIC_`)
- Toda chamada de IA passa pelas API routes (`/api/chat`, `/api/lyrics`) — nunca chamar provedores de IA direto do cliente

## Stack Técnico
- **Framework**: Next.js 15 (App Router, Turbopack) + React 19 + TypeScript
- **Styling**: Tailwind CSS v3 + Lucide Icons + Framer Motion
- **Estado**: Zustand com persistência em localStorage
- **IA**: OpenAI via API routes server-side (modelo configurável por `OPENAI_MODEL`, padrão `gpt-4o-mini`)
- **Testes**: Vitest (+ coverage v8)

## Estrutura do Projeto
```
/
├── src/
│   ├── app/            # App Router + API routes (/api/chat, /api/lyrics)
│   ├── components/     # Componentes React (chat, editor, preview, sidebar, ui)
│   ├── services/       # sunoService, sunoStyleLibrary, aiService, rhymeService
│   ├── lib/            # Cliente OpenAI server-side + system prompts
│   ├── store/          # Estado global (Zustand)
│   ├── utils/          # Utilitários (cn, sectionLabels)
│   └── types/          # Tipos, incluindo SunoAdvancedFormat e SUNO_LIMITS
├── public/             # Assets estáticos
├── docs/               # Documentação (guia de campos do Suno)
└── tests/              # Testes Vitest dos serviços
```

## Convenções do Domínio Suno
- `SunoAdvancedFormat` (em `src/types/index.ts`) espelha o formulário real do Suno Custom Mode; `SUNO_LIMITS` define os limites de caracteres por campo (title 80, lyrics 5000, style 1000, excludeStyles 200)
- O campo Style of Music é gerado SEMPRE em inglês (o Suno responde melhor a descritores em inglês, mesmo com letra em português) — descritores novos em `sunoStyleLibrary.ts` não devem conter caracteres acentuados (há teste garantindo isso)
- Novos tipos de seção ou anotações vocais devem ser adicionados em três lugares: o union type em `types/index.ts`, os mapas de tags em `sunoService.ts` e os labels em `utils/sectionLabels.ts`

## Critérios de Qualidade
- Testes unitários para os serviços (núcleo Suno coberto por `tests/`)
- `npm run lint`, `npm run type-check` e `npm test` devem passar antes de commit
- Validação de entrada de dados nas API routes
- Interface responsiva e acessível
- Performance otimizada para geração de conteúdo
