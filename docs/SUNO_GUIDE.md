# Guia: Como o Lyrics Prompter preenche o Suno Custom Mode

Este guia explica cada campo do formulário **Custom Mode** do Suno (v5/v5.5), como o Lyrics Prompter o gera, e como usar o resultado. Serve tanto para usuários do app quanto para quem quer entender prompt engineering para o Suno.

## Visão geral do fluxo

1. Crie a letra (via chat com IA ou editor manual)
2. Escolha **gênero** e **mood** no painel "Suno Custom Mode"
3. Ajuste Vocal Gender, Weirdness e Style Influence se quiser
4. Copie cada campo para o input correspondente no [suno.com/create](https://suno.com/create) (modo Custom)

## Os campos, um a um

### Title (limite: 80 caracteres)

O título da música. O app usa o título do projeto, truncado no limite. Se ficar vazio, o Suno gera um título automático (o app avisa com um warning).

### Lyrics (limite: 5.000 caracteres)

A letra completa, dividida por **meta-tags de seção** — é assim que o Suno entende a estrutura da música. Tags suportadas pelo app:

| Tag | Uso |
|---|---|
| `[Intro]` | Abertura (pode ser instrumental — deixe sem linhas) |
| `[Verse]` | Verso |
| `[Pre-Chorus]` | Preparação para o refrão |
| `[Chorus]` | Refrão — o Suno canta refrões marcados com muito mais consistência |
| `[Post-Chorus]` | Complemento após o refrão |
| `[Bridge]` | Ponte |
| `[Hook]` | Gancho repetitivo curto |
| `[Break]` / `[Instrumental Break]` | Pausa / trecho instrumental |
| `[Guitar Solo]` | Solo |
| `[Interlude]` | Interlúdio |
| `[Spoken Word]` | Trecho falado |
| `[Outro]` | Encerramento |
| `[End]` | Marca o fim — evita que o Suno estique a música |

**Anotações vocais** podem acompanhar a tag de seção, ex: `[Chorus] [Harmonies]`. O app suporta: `[Female Vocal]`, `[Male Vocal]`, `[Duet]`, `[Harmonies]`, `[Whisper]`, `[Spoken Word]`, `[Ad-libs]`, `[Powerful Vocals]`, `[Soft Vocals]`.

**Dica:** músicas sem `[Chorus]` ou `[Hook]` tendem a sair sem estrutura memorável — o validador do app avisa quando isso acontece.

### Style of Music (limite: 1.000 caracteres)

A descrição sonora da música. **Regra de ouro: escreva em inglês**, mesmo que a letra seja em português — o Suno foi treinado majoritariamente com descritores em inglês e responde muito melhor a eles.

O app monta esse campo automaticamente a partir do gênero escolhido, combinando:

- **Núcleo do gênero** — ex: `brazilian samba, roda de samba, carioca groove`
- **Instrumentação típica** — ex: `cavaquinho, pandeiro, surdo drum, tamborim`
- **BPM médio do gênero** — ex: `102 BPM`
- **Descritores de produção** — ex: `live acoustic feel, warm percussion ensemble`
- **Mood em inglês** — ex: `festive, celebratory party vibe`
- **Vocal** — `male vocals` / `female vocals` quando definido
- **Idioma** — `portuguese lyrics, brazilian portuguese vocals` (sempre incluído)
- **Seus descritores extras** — o campo "Estilo adicional" do painel

Os perfis dos 15 gêneros estão em [`src/services/sunoStyleLibrary.ts`](../src/services/sunoStyleLibrary.ts) — contribuições com novos gêneros são bem-vindas (mantenha os descritores em inglês, sem acentos; há teste garantindo isso).

### Exclude Styles (limite: 200 caracteres)

Tags negativas: o que o Suno deve **evitar**. Cada gênero sugere exclusões típicas (ex: bossa nova exclui `distorted guitar, heavy drums, edm, shouting`). Você pode sobrescrever com sua própria lista no app.

### Vocal Gender

`Male` / `Female` / Auto. Além de setar a opção no Suno, o app injeta `male vocals`/`female vocals` no Style — os dois reforços juntos dão resultado mais consistente.

### Weirdness (slider 0–100%)

Quanta liberdade criativa o Suno tem para fugir do convencional.

- **25–40%**: faixa segura — estrutura e vocais estáveis (a maioria dos gêneros do app recomenda algo aqui)
- **Acima de 60%**: experimental — vocais e estrutura podem desestabilizar (o validador avisa)

### Style Influence (slider 0–100%)

Quão fortemente a descrição de estilo guia a geração. **~70%** é o equilíbrio recomendado entre fidelidade ao estilo e variedade criativa. Gêneros mais codificados (sertanejo, forró, pagode) sugerem 75%; gêneros que vivem de improviso (jazz) sugerem 60%.

### Persona (opcional)

Personas mantêm a mesma identidade vocal entre músicas diferentes — útil para criar um "artista" consistente. O app permite anotar a descrição da persona no projeto; a criação da persona em si é feita dentro do Suno a partir de uma música gerada.

## Limites por campo (resumo)

| Campo | Limite |
|---|---|
| Title | 80 |
| Lyrics | 5.000 |
| Style of Music | 1.000 |
| Exclude Styles | 200 |

Esses limites estão codificados em [`SUNO_LIMITS`](../src/types/index.ts) e são validados em tempo real no painel de export. Se o Suno mudar os limites em versões futuras, é um lugar só para atualizar.
