# Lyrics Prompter - Briefing do Projeto

## Visão Geral
O Lyrics Prompter é uma aplicação web open source (FM LAB) que combina inteligência artificial com interface intuitiva para criação de letras musicais em português, especificamente formatadas para uso no Suno AI.

## Status Atual (v0.2.0)

**Implementado:**
- Chat de criação com IA (server-side, chave protegida) e geração estruturada de letras
- Editor com 14 tipos de seção do Suno + anotações vocais, análise de rimas e métrica em PT
- Export alinhado ao Suno Custom Mode v5/v5.5: Title, Lyrics com meta-tags, Style of Music em inglês (biblioteca de 15 gêneros com BPM e instrumentação), Exclude Styles, Vocal Gender, Weirdness e Style Influence — com validação por campo e cópia individual
- Múltiplos projetos persistidos localmente; suíte de testes Vitest para o núcleo Suno

**Próximos passos:** presets de estrutura por gênero, personas salvas, suporte a outros provedores de IA (Claude, Ollama), histórico de versões. Veja o roadmap no README.

## Objetivos Principais

### 1. Criação Assistida de Letras
- Geração de letras originais baseadas em prompts do usuário
- Suporte a diferentes gêneros musicais brasileiros
- Análise de estrutura lírica (versos, refrãos, pontes)
- Sugestões de rimas e métricas

### 2. Interface de Chat Inteligente
- Chat conversacional para refinar ideias
- Histórico de sessões de criação
- Sugestões contextuais em tempo real
- Feedback sobre qualidade das letras

### 3. Canvas de Edição
- Editor visual para estruturação das letras
- Preview em tempo real da formatação
- Ferramentas de edição colaborativa
- Exportação otimizada para Suno AI

## Funcionalidades Detalhadas

### Core Features
1. **Gerador de Letras IA**
   - Prompts temáticos (amor, saudade, festa, etc.)
   - Análise de sentimento e tom
   - Adaptação por gênero musical
   - Verificação de originalidade

2. **Editor Avançado**
   - Syntax highlighting para estruturas musicais
   - Contador de sílabas e métrica
   - Análise de rimas (toantes, consoantes)
   - Sugestões de melhorias

3. **Formatação Suno AI**
   - Tags automáticas de estrutura
   - Formatação de metadados
   - Otimização de prompt para IA musical
   - Export direto para clipboard

### Features Secundárias
- Biblioteca de rimas em português
- Templates de gêneros musicais
- Colaboração em tempo real
- Histórico e versionamento
- Análise de popularidade de temas

## Persona do Usuário

### Usuário Primário: Criador Musical Independente
- **Perfil**: Músicos, produtores, letristas iniciantes/intermediários
- **Necessidades**: Criar letras rapidamente, superar bloqueios criativos
- **Contexto**: Uso do Suno AI para produção musical
- **Frustrações**: Dificuldade com rimas, estrutura inadequada

### Usuário Secundário: Estudante de Música
- **Perfil**: Estudantes de composição, oficinas de música
- **Necessidades**: Aprender técnicas de escrita, experimentar estilos
- **Contexto**: Projetos acadêmicos e exercícios criativos

## Especificações Técnicas

### Frontend
- **Framework**: Next.js 15 (App Router) + React 19 com TypeScript
- **Styling**: Tailwind CSS
- **Estado**: Zustand com persistência em localStorage
- **Editor**: Editor estruturado por seções (React), sem dependência de canvas

### Backend/IA
- **API**: Next.js API routes (server-side, sem backend separado)
- **IA**: OpenAI (modelo configurável via env); suporte a Claude e modelos locais no roadmap
- **Persistência**: localStorage no navegador (roda 100% local, sem banco de dados)

### Integrações
- **Suno AI**: geração de todos os campos do Custom Mode (v5/v5.5) prontos para copiar; ver `docs/SUNO_GUIDE.md`
- **Rimas**: análise própria em português (`rhymeService`)
- Futuro: análise de tendências musicais (Spotify/Deezer), dicionários de rimas externos

## Fluxo de Usuário

### Fluxo Principal
1. **Entrada**: Usuário descreve tema/conceito da música
2. **Configuração**: Escolhe gênero, tom, estrutura desejada
3. **Geração**: IA cria primeira versão da letra
4. **Refinamento**: Chat interativo para ajustes
5. **Edição**: Canvas visual para estruturação final
6. **Export**: Formatação otimizada para Suno AI

### Fluxos Alternativos
- Importação de letras existentes para refinamento
- Colaboração multi-usuário em tempo real
- Templates pré-definidos para iniciantes

## Métricas de Sucesso

### Técnicas
- Tempo de geração < 10 segundos
- Precisão de rimas > 90%
- Uptime > 99.5%
- Mobile responsiveness 100%

### Usuário
- Taxa de satisfação > 4.5/5
- Tempo médio de sessão > 15 minutos
- Taxa de retenção mensal > 60%
- NPS > 50

## Cronograma Proposto

### Fase 1 (Semanas 1-2): MVP Core
- Interface básica de chat
- Geração simples de letras
- Editor de texto básico

### Fase 2 (Semanas 3-4): Features Avançadas
- Canvas de edição visual
- Formatação Suno AI
- Análise de rimas

### Fase 3 (Semanas 5-6): Polimento
- Otimizações de performance
- Testes de usuário
- Documentação final

## Riscos e Mitigações

### Riscos Técnicos
- **Latência da IA**: Cache inteligente, fallbacks
- **Qualidade das letras**: Fine-tuning, validação humana
- **Escalabilidade**: Arquitetura serverless, CDN

### Riscos de Produto
- **Adoção**: Beta testing, marketing targeted
- **Competição**: Features únicas, foco no português
- **Monetização**: Freemium model, parcerias

## Considerações de Design

### UX Principles
- **Simplicidade**: Interface intuitiva, onboarding claro
- **Velocidade**: Feedback imediato, loading states
- **Personalização**: Preferências salvos, sugestões adaptivas

### UI Guidelines
- **Tema Musical**: Paleta inspirada em instrumentos brasileiros
- **Acessibilidade**: WCAG 2.1 AA compliance
- **Responsividade**: Mobile-first approach