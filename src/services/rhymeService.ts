import { RhymeAnalysis, MetricsAnalysis } from '@/types';

class RhymeService {
  private vowels = ['a', 'e', 'i', 'o', 'u', 'á', 'é', 'í', 'ó', 'ú', 'â', 'ê', 'ô', 'ã', 'õ'];
  private consonants = [
    'b', 'c', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'm', 'n', 'p', 'q', 'r', 's', 't', 'v', 'w', 'x', 'y', 'z',
    'ç', 'ch', 'lh', 'nh'
  ];

  // Database of common rhymes in Portuguese
  private rhymeDatabase: { [key: string]: string[] } = {
    'ão': ['coração', 'paixão', 'canção', 'emoção', 'solidão', 'razão', 'ilusão'],
    'ar': ['amar', 'sonhar', 'voar', 'cantar', 'dançar', 'olhar', 'encontrar'],
    'er': ['viver', 'morrer', 'nascer', 'crescer', 'aprender', 'entender', 'conhecer'],
    'ir': ['partir', 'sorrir', 'curtir', 'seguir', 'construir', 'descobrir', 'sentir'],
    'ade': ['saudade', 'verdade', 'liberdade', 'felicidade', 'amizade', 'cidade', 'idade'],
    'or': ['amor', 'dor', 'cor', 'flor', 'calor', 'valor', 'sabor'],
    'ez': ['vez', 'talvez', 'rapidez', 'timidez', 'beleza', 'natureza', 'tristeza'],
    'ente': ['gente', 'mente', 'presente', 'diferente', 'permanente', 'quente', 'fonte'],
    'ida': ['vida', 'partida', 'ferida', 'saída', 'perdida', 'querida', 'medida'],
    'inho': ['caminho', 'carinho', 'sozinho', 'pequeninho', 'passarinho', 'ventinho', 'momentinho'],
  };

  analyzeRhyme(lines: string[]): RhymeAnalysis {
    if (lines.length < 2) {
      return {
        scheme: '',
        quality: 0,
        suggestions: ['Adicione mais linhas para análise de rimas'],
      };
    }

    const endSounds = lines.map(line => this.extractEndSound(line));
    const scheme = this.determineRhymeScheme(endSounds);
    const quality = this.calculateRhymeQuality(endSounds);
    const suggestions = this.generateRhymeSuggestions(lines);

    return { scheme, quality, suggestions };
  }

  analyzeMetrics(lines: string[]): MetricsAnalysis {
    const syllableCounts = lines.map(line => this.countSyllables(line));
    const rhythm = this.analyzeRhythm(lines);
    const consistency = this.calculateMetricsConsistency(syllableCounts);

    return {
      syllableCount: syllableCounts,
      rhythm,
      consistency,
    };
  }

  findRhymes(word: string): string[] {
    const endSound = this.extractEndSound(word);
    const rhymes: string[] = [];

    // Search in rhyme database
    for (const [ending, words] of Object.entries(this.rhymeDatabase)) {
      if (endSound.includes(ending) || ending.includes(endSound)) {
        rhymes.push(...words.filter(w => w !== word.toLowerCase()));
      }
    }

    // Generate additional rhymes based on phonetic similarity
    const phoneticRhymes = this.generatePhoneticRhymes(word);
    rhymes.push(...phoneticRhymes);

    // Remove duplicates and return
    return [...new Set(rhymes)].slice(0, 10);
  }

  private extractEndSound(line: string): string {
    const cleanLine = line
      .toLowerCase()
      .replace(/[^a-záéíóúâêôãõç\s]/g, '')
      .trim();

    const words = cleanLine.split(/\s+/);
    const lastWord = words[words.length - 1];

    if (!lastWord) return '';

    // Extract the ending sound (usually last 2-3 characters)
    const minLength = Math.min(3, lastWord.length);
    return lastWord.slice(-minLength);
  }

  private determineRhymeScheme(endSounds: string[]): string {
    const schemes: { [key: string]: string } = {};
    let currentLetter = 'A';
    let scheme = '';

    for (const sound of endSounds) {
      if (!schemes[sound]) {
        schemes[sound] = currentLetter;
        currentLetter = String.fromCharCode(currentLetter.charCodeAt(0) + 1);
      }
      scheme += schemes[sound];
    }

    return scheme;
  }

  private calculateRhymeQuality(endSounds: string[]): number {
    if (endSounds.length < 2) return 0;

    let matches = 0;
    let total = 0;

    for (let i = 0; i < endSounds.length; i++) {
      for (let j = i + 1; j < endSounds.length; j++) {
        total++;
        if (this.soundsRhyme(endSounds[i], endSounds[j])) {
          matches++;
        }
      }
    }

    return total > 0 ? (matches / total) * 100 : 0;
  }

  private soundsRhyme(sound1: string, sound2: string): boolean {
    if (sound1 === sound2) return true;

    // Check for similar endings
    const similarity = this.calculateSoundSimilarity(sound1, sound2);
    return similarity > 0.6;
  }

  private calculateSoundSimilarity(sound1: string, sound2: string): number {
    const len1 = sound1.length;
    const len2 = sound2.length;
    const maxLen = Math.max(len1, len2);

    if (maxLen === 0) return 1;

    let matches = 0;
    const minLen = Math.min(len1, len2);

    for (let i = 0; i < minLen; i++) {
      if (sound1[len1 - 1 - i] === sound2[len2 - 1 - i]) {
        matches++;
      } else {
        break;
      }
    }

    return matches / maxLen;
  }

  private countSyllables(line: string): number {
    const cleanLine = line
      .toLowerCase()
      .replace(/[^a-záéíóúâêôãõç\s]/g, '')
      .trim();

    if (!cleanLine) return 0;

    // Basic syllable counting for Portuguese
    const vowelGroups = cleanLine.match(/[aeiouáéíóúâêôãõ]+/g) || [];

    let syllables = vowelGroups.length;

    // Adjust for diphthongs and special cases
    for (const group of vowelGroups) {
      if (group.length > 1) {
        // Common diphthongs that count as one syllable
        const diphthongs = ['ai', 'au', 'ei', 'eu', 'oi', 'ou', 'ui'];
        let isDiphthong = false;

        for (const diphthong of diphthongs) {
          if (group.includes(diphthong)) {
            syllables--;
            isDiphthong = true;
            break;
          }
        }

        // If not a diphthong, it might be a hiatus
        if (!isDiphthong && group.length === 2) {
          const hiatus = ['ia', 'ie', 'io', 'ua', 'ue', 'uo'];
          for (const h of hiatus) {
            if (group === h) {
              syllables++; // Hiatus adds a syllable
              break;
            }
          }
        }
      }
    }

    return Math.max(1, syllables);
  }

  private analyzeRhythm(lines: string[]): string {
    const patterns: { [key: string]: string } = {
      '8-8-8-8': 'Redondilha maior (verso tradicional)',
      '7-7-7-7': 'Redondilha menor (verso popular)',
      '10-10-10-10': 'Decassílabo (verso clássico)',
      '12-12-12-12': 'Dodecassílabo (alexandrino)',
    };

    const syllableCounts = lines.map(line => this.countSyllables(line));
    const pattern = syllableCounts.join('-');

    for (const [key, description] of Object.entries(patterns)) {
      if (pattern === key) {
        return description;
      }
    }

    // Check for consistent patterns
    const unique = [...new Set(syllableCounts)];
    if (unique.length === 1) {
      return `Métrica consistente (${unique[0]} sílabas)`;
    }

    return 'Métrica livre';
  }

  private calculateMetricsConsistency(syllableCounts: number[]): number {
    if (syllableCounts.length === 0) return 0;

    const avg = syllableCounts.reduce((a, b) => a + b, 0) / syllableCounts.length;
    const variance = syllableCounts.reduce((acc, count) => acc + Math.pow(count - avg, 2), 0) / syllableCounts.length;
    const stdDev = Math.sqrt(variance);

    // Convert to percentage (lower standard deviation = higher consistency)
    return Math.max(0, 100 - (stdDev * 20));
  }

  private generateRhymeSuggestions(lines: string[]): string[] {
    const suggestions: string[] = [];
    const lastLine = lines[lines.length - 1];

    if (!lastLine) return suggestions;

    const lastWord = lastLine.trim().split(/\s+/).pop();
    if (!lastWord) return suggestions;

    const rhymes = this.findRhymes(lastWord);

    if (rhymes.length > 0) {
      suggestions.push(`Palavras que rimam com "${lastWord}": ${rhymes.slice(0, 5).join(', ')}`);
    }

    // Analyze metrics
    const metrics = this.analyzeMetrics(lines);
    if (metrics.consistency < 70) {
      suggestions.push('Considere manter uma métrica mais consistente entre os versos');
    }

    // Suggest improvements based on rhyme quality
    const rhymeAnalysis = this.analyzeRhyme(lines);
    if (rhymeAnalysis.quality < 50) {
      suggestions.push('Tente melhorar as rimas para criar mais musicalidade');
    }

    return suggestions;
  }

  private generatePhoneticRhymes(word: string): string[] {
    const baseWord = word.toLowerCase();
    const rhymes: string[] = [];

    // Common Portuguese word endings and their rhyming words
    const endings = [
      { pattern: /ção$/, rhymes: ['coração', 'canção', 'emoção', 'paixão'] },
      { pattern: /ade$/, rhymes: ['saudade', 'verdade', 'cidade', 'amizade'] },
      { pattern: /ento$/, rhymes: ['momento', 'sentimento', 'pensamento', 'tempo'] },
      { pattern: /inha$/, rhymes: ['sozinha', 'caminha', 'rainha', 'minha'] },
      { pattern: /eiro$/, rhymes: ['primeiro', 'verdadeiro', 'inteiro', 'brasileiro'] },
    ];

    for (const { pattern, rhymes: wordList } of endings) {
      if (pattern.test(baseWord)) {
        rhymes.push(...wordList.filter(w => w !== baseWord));
      }
    }

    return rhymes;
  }
}

export const rhymeService = new RhymeService();