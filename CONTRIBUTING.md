# Contribuindo com o Lyrics Prompter

Obrigado pelo interesse em contribuir! Este é um projeto open source do FM LAB para a comunidade musical brasileira — toda ajuda é bem-vinda, de correções de typo a novos gêneros musicais.

## Como rodar o projeto

```bash
git clone https://github.com/photografereth/lyrics_prompter.git
cd lyrics_prompter
npm install
cp .env.local.example .env.local   # OPENAI_API_KEY opcional (app funciona em modo demo sem ela)
npm run dev
```

## Antes de abrir um PR

Rode a validação — tudo precisa passar:

```bash
npm run lint
npm run type-check
npm test
npm run build
```

O CI (GitHub Actions) roda exatamente esses quatro passos em cada PR — rodá-los localmente evita idas e vindas.

## Onde contribuir

### Novos gêneros musicais

O lugar mais fácil de contribuir! Adicione um perfil em `src/services/sunoStyleLibrary.ts` e o tipo em `MusicGenre` (`src/types/index.ts`). Regras:

- Descritores **em inglês, sem acentos** (o Suno responde melhor assim — há teste que garante)
- Inclua: núcleo do gênero, instrumentação, faixa de BPM realista, descritores de produção, exclusões típicas e sliders recomendados
- Adicione o gênero aos testes em `tests/sunoStyleLibrary.test.ts` (o contador de gêneros)

### Novos tipos de seção ou anotações vocais

Três lugares para atualizar em conjunto:

1. Union type em `src/types/index.ts` (`SunoSectionType` / `VocalAnnotation`)
2. Mapas de tags em `src/services/sunoService.ts` (`SECTION_TAGS` / `ANNOTATION_TAGS`)
3. Labels em português em `src/utils/sectionLabels.ts`

### Roadmap aberto

- Presets completos de estrutura por gênero (templates prontos)
- Biblioteca de personas salvas
- Suporte a outros provedores de IA (Claude, modelos locais via Ollama)
- Histórico de versões por projeto
- Feedback loop: análise de métrica corrigindo versos automaticamente

## Diretrizes

- Letras e exemplos devem ser **originais** — nunca reproduza letras protegidas por direitos autorais
- Chaves de API ficam apenas no servidor (API routes) — nunca em código cliente
- Escreva testes para lógica nova nos serviços
- PRs pequenos e focados são revisados mais rápido

## Fluxo

1. Fork o projeto
2. Crie uma branch (`git checkout -b feature/MinhaFeature`)
3. Commit com mensagens descritivas
4. Push e abra um Pull Request explicando o quê e o porquê
