# 🎵 Lyrics Prompter

[![CI](https://github.com/photografereth/lyrics_prompter/actions/workflows/ci.yml/badge.svg)](https://github.com/photografereth/lyrics_prompter/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

> **Um presente do FM LAB para a comunidade musical brasileira** 🇧🇷
>
> Crie letras em português otimizadas para o **Suno AI** — com todos os campos do Custom Mode preenchidos automaticamente: Style of Music em inglês, Exclude Styles, meta-tags de seção, Vocal Gender, Weirdness e Style Influence.

Open source, gratuito, roda 100% na sua máquina. Feito para músicos, produtores e letristas que querem tirar o máximo do Suno sem decorar prompt engineering.

## ✨ Por que este projeto é diferente

A maioria das ferramentas gera um "texto de prompt" genérico. O Lyrics Prompter espelha o **formulário real do Suno Custom Mode (v5/v5.5)**, campo a campo:

| Campo do Suno | O que o app gera | Limite respeitado |
|---|---|---|
| **Title** | Título da música | 80 caracteres |
| **Lyrics** | Letra com meta-tags (`[Verse]`, `[Pre-Chorus]`, `[Hook]`, `[Instrumental Break]`...) | 5.000 caracteres |
| **Style of Music** | Descrição em inglês (o Suno responde melhor a descritores em inglês, mesmo com letra em PT) com gênero, instrumentação, BPM e mood | 1.000 caracteres |
| **Exclude Styles** | Tags negativas sugeridas por gênero | 200 caracteres |
| **Vocal Gender** | Masculino / Feminino / Auto | — |
| **Weirdness** | Slider com valor recomendado por gênero | 0–100% |
| **Style Influence** | Slider com valor recomendado por gênero | 0–100% |

Cada campo tem **contador de caracteres, validação e botão de copiar individual** — é só colar no campo correspondente do Suno.

## 🎛️ Funcionalidades

- **🤖 Chat de criação com IA** — descreva o tema e refine a letra conversando (a chave de API fica só no servidor, nunca no navegador)
- **✏️ Editor estruturado** — 14 tipos de seção do Suno + anotações vocais (`[Harmonies]`, `[Whisper]`, `[Ad-libs]`...)
- **🎼 Biblioteca de estilos** — perfis completos em inglês para 15 gêneros (samba, sertanejo, MPB, funk, forró, pagode, axé, bossa nova...) com instrumentação, BPM típico e sliders recomendados
- **🔍 Análise de rimas e métrica** em português
- **✅ Validação em tempo real** contra os limites reais do Suno, com erros e avisos acionáveis
- **📂 Múltiplos projetos** persistidos localmente no navegador

## 🚀 Rodando local

Pré-requisitos: Node.js 18+

```bash
git clone https://github.com/photografereth/lyrics_prompter.git
cd lyrics_prompter
npm install
cp .env.local.example .env.local   # adicione sua OPENAI_API_KEY (opcional)
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

> **Sem provedor configurado?** O app funciona em modo demo: o editor, a formatação Suno e a validação funcionam normalmente — só a geração por IA fica indisponível.

### Configuração de IA

Escolha um provedor e reinicie o servidor. A seleção vale para o chat e a geração de letras. Se você já usa OpenAI, a configuração atual continua válida.

No `.env.local` (a chave fica **apenas no servidor**, via API routes):

```bash
OPENAI_API_KEY=sua_chave_aqui
# OPENAI_MODEL=gpt-4o-mini   # opcional, este é o padrão
```

Para trabalhar localmente, instale o modelo no Ollama e confira o nome com `ollama list`. Exemplo para um servidor na mesma máquina do Next.js

```bash
AI_PROVIDER=ollama
OLLAMA_MODEL=llama3.2
# OLLAMA_BASE_URL=http://localhost:11434
```

O endereço é a raiz do Ollama, sem `/api/chat`. Confira o destino antes de enviar textos privados. Com um endereço remoto ou modelo de nuvem, o processamento pode sair da máquina.

| Outra opção | Variáveis necessárias no servidor |
| --- | --- |
| `AI_PROVIDER=anthropic` | `ANTHROPIC_API_KEY` e `ANTHROPIC_MODEL` com o ID de um modelo Claude disponível na conta |
| `AI_PROVIDER=compatible` | `COMPATIBLE_BASE_URL` (raiz da API, incluindo `/v1` quando necessário), `COMPATIBLE_API_KEY` e `COMPATIBLE_MODEL` para um serviço Chat Completions que aceite `max_tokens` |

Use uma chave própria do serviço escolhido e HTTPS para serviços remotos. O chat envia a mensagem e até dez mensagens anteriores. A geração envia os dados do formulário. Se o modelo falhar ou devolver uma letra inválida, o servidor não tenta outro provedor. Para voltar à OpenAI, remova `AI_PROVIDER` e restaure a configuração original.

## 🎯 Fluxo de uso

1. **Crie um projeto** na sidebar
2. **Converse com a IA** — "quero um sertanejo sofrido sobre reencontro" — ou monte a letra direto no editor
3. **Escolha gênero e mood** no painel Suno — o app monta Style, Exclude e sliders automaticamente
4. **Ajuste** Vocal Gender, Weirdness e Style Influence se quiser
5. **Copie campo a campo** para o Suno Custom Mode (ou "Copiar Tudo" / exportar TXT)

## 🧪 Desenvolvimento

```bash
npm run dev            # servidor de desenvolvimento
npm run build          # build de produção
npm run lint           # ESLint
npm run type-check     # TypeScript
npm test               # testes (Vitest)
npm run test:coverage  # cobertura
```

### Stack

- **Next.js 15** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS** + Lucide Icons + Framer Motion
- **Zustand** com persistência local
- **API routes server-side** para IA (provedor e modelo configuráveis)
- **Vitest** para testes

### Estrutura

```
src/
├── app/                 # App Router + API routes (/api/chat, /api/lyrics)
├── components/          # Chat, editor, painel Suno, sidebar, UI base
├── services/
│   ├── sunoService.ts       # Geração e validação do formato Suno Custom Mode
│   ├── sunoStyleLibrary.ts  # Perfis de estilo por gênero (inglês, BPM, sliders)
│   ├── aiService.ts         # Facade cliente → API routes
│   └── rhymeService.ts      # Análise de rimas/métrica em PT
├── lib/                 # Provedores de IA no servidor e prompts de sistema
├── store/               # Estado global (Zustand)
├── types/               # Tipos, incluindo SunoAdvancedFormat e SUNO_LIMITS
└── utils/               # Utilitários
tests/                   # Testes Vitest dos serviços
```

## 🤝 Contribuindo

Contribuições são muito bem-vindas! Ideias no radar:

- [ ] Presets completos de estrutura por gênero (templates prontos)
- [ ] Biblioteca de personas salvas
- [ ] Suporte a outros provedores de IA (Claude, modelos locais via Ollama)
- [ ] Histórico de versões por projeto
- [ ] Feedback loop: análise de métrica corrigindo versos automaticamente

Fluxo padrão:

1. Fork o projeto
2. Crie uma branch (`git checkout -b feature/MinhaFeature`)
3. Commit (`git commit -m 'Adiciona MinhaFeature'`)
4. Push (`git push origin feature/MinhaFeature`)
5. Abra um Pull Request

## 🛡️ Uso responsável

- ✅ Criação de letras **originais**
- ✅ Ferramentas educativas de composição
- ❌ Reprodução de letras protegidas por direitos autorais
- ❌ Conteúdo ofensivo ou discriminatório

## 📝 Licença

MIT — veja [LICENSE](LICENSE). Use, modifique e compartilhe à vontade.

---

**Feito com ❤️ pelo [FM LAB](https://github.com/photografereth) para músicos brasileiros** 🇧🇷

Se este projeto te ajudou, deixe uma ⭐ e compartilhe sua música criada com ele nas redes marcando o FM LAB!
