# Lyrics Prompter - Escopo do Projeto

## Objetivo
Desenvolvimento de um agente especializado em criação de letras musicais em português, com interface de chat e canvas para formatação otimizada para o Suno AI.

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

## Stack Técnico Proposto
*A ser definido baseado nas necessidades do projeto*

## Estrutura do Projeto
```
/
├── src/
│   ├── components/     # Componentes React
│   ├── services/       # Serviços de IA e formatação
│   ├── utils/          # Utilitários gerais
│   └── types/          # Definições de tipos
├── public/             # Assets estáticos
├── docs/               # Documentação
└── tests/              # Testes automatizados
```

## Critérios de Qualidade
- Code coverage mínimo: 80%
- Testes unitários para componentes críticos
- Validação de entrada de dados
- Interface responsiva e acessível
- Performance otimizada para geração de conteúdo