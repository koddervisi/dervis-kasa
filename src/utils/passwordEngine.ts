export interface RandomPasswordOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
}

export interface PassphraseOptions {
  wordCount: number;
  separator: '-' | '.' | '_';
  includeNumbers: boolean;
  capitalize: boolean;
  lang: 'tr' | 'en';
}

export type StrengthTier = 'weak' | 'fair' | 'strong' | 'unbreakable';

export interface PasswordAnalysis {
  entropyBits: number;
  poolSize: number;
  tier: StrengthTier;
  score: number; // 0..100
  crackSeconds: number;
  crackTimeLabel: { tr: string; en: string };
  warnings: Array<'common' | 'cityYear' | 'sequential' | 'repeated' | 'short'>;
}

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const DIGITS = '0123456789';
const SYMBOLS = '!@#$%^&*()-_=+[]{}|;:,.<>?';
const AMBIGUOUS = new Set(['0', 'O', 'o', '1', 'l', 'I', '|']);

// Curated ASCII-safe memorable Turkish & English words (128 each = 7 bits/word)
export const TR_WORDS: readonly string[] = [
  'kartal', 'zeytin', 'bulut', 'deniz', 'pusula', 'fener', 'orman', 'nehir',
  'yildiz', 'gunes', 'yaprak', 'kayak', 'liman', 'kale', 'toprak', 'ruzgar',
  'bahce', 'dagci', 'kemer', 'elmas', 'yakut', 'zumrut', 'bakir', 'demir',
  'celik', 'altin', 'gumus', 'mermer', 'kristal', 'seda', 'vadi', 'yayla',
  'sahil', 'dalga', 'kopru', 'kule', 'saray', 'avlu', 'bambu', 'sedir',
  'cinar', 'defne', 'kekik', 'lavanta', 'nane', 'badem', 'ceviz', 'incir',
  'narin', 'sakin', 'cesur', 'parlak', 'derin', 'serin', 'ozgur', 'guclu',
  'hizli', 'canli', 'berrak', 'duru', 'aslan', 'kaplan', 'sahin', 'atmaca',
  'yunus', 'balina', 'geyik', 'tilki', 'sincap', 'kirpi', 'turna', 'serce',
  'marti', 'baykus', 'panda', 'koala', 'kutup', 'eksen', 'yori', 'kivilcim',
  'alev', 'duman', 'yagmur', 'simsek', 'firtina', 'meltem', 'poyraz', 'lodos',
  'seher', 'safak', 'aksam', 'gece', 'aydin', 'golge', 'isik', 'prizma',
  'merkez', 'yuzey', 'yapi', 'kalkan', 'kilit', 'anahtar', 'sifre', 'kasa',
  'muhur', 'rota', 'harita', 'yelken', 'dumen', 'gemi', 'vapur', 'tren',
  'rayli', 'metro', 'roket', 'uydu', 'yildirim', 'gezegen', 'galaksi', 'evren',
  'atom', 'foton', 'kuantum', 'sinyal', 'frekans', 'dalga2', 'kodcu', 'dervis',
];

export const EN_WORDS: readonly string[] = [
  'falcon', 'olive', 'cloud', 'ocean', 'compass', 'beacon', 'forest', 'river',
  'nebula', 'solar', 'ember', 'glacier', 'harbor', 'citadel', 'canyon', 'breeze',
  'meadow', 'summit', 'timber', 'quartz', 'garnet', 'cobalt', 'copper', 'nickel',
  'titanium', 'silver', 'marble', 'crystal', 'echo', 'valley', 'plateau', 'shore',
  'ripple', 'bridge', 'tower', 'arcade', 'bamboo', 'cedar', 'willow', 'laurel',
  'thyme', 'mint', 'almond', 'walnut', 'citrus', 'amber', 'calm', 'brave',
  'bright', 'deep', 'crisp', 'free', 'steady', 'swift', 'vivid', 'clear',
  'panther', 'tiger', 'hawk', 'osprey', 'dolphin', 'orca', 'elk', 'fox',
  'otter', 'badger', 'crane', 'sparrow', 'gull', 'owl', 'lynx', 'wolf',
  'polar', 'axis', 'orbit', 'spark', 'flame', 'vapor', 'rain', 'thunder',
  'squall', 'zephyr', 'dawn', 'dusk', 'twilight', 'shadow', 'prism', 'lumen',
  'matrix', 'vector', 'shield', 'cipher', 'vault', 'keycard', 'seal', 'anchor',
  'route', 'atlas', 'sail', 'rudder', 'vessel', 'ferry', 'express', 'rail',
  'rocket', 'probe', 'comet', 'planet', 'galaxy', 'cosmos', 'photon', 'quark',
  'signal', 'pulse', 'kernel', 'daemon', 'socket', 'packet', 'ledger', 'vertex',
  'zenith', 'nadir', 'horizon', 'tundra', 'delta', 'fjord', 'reef', 'monolith',
];

const COMMON_WEAK = new Set([
  '123456', '12345678', '123456789', '1234567890', 'password', 'password123',
  'qwerty', 'qwerty123', 'abc123', 'admin', 'admin123', 'letmein', 'welcome',
  'iloveyou', '111111', '000000', '654321', 'asdfgh', 'zxcvbn', 'parola',
  'sifre', 'sifre123', 'turkiye', 'istanbul', 'ankara', 'izmir', 'galatasaray',
  'fenerbahce', 'besiktas', 'trabzonspor', 'sanane', 'asdasd', '1q2w3e4r',
]);

const TURKISH_CITIES_AND_PATTERNS =
  /^(istanbul|ankara|izmir|bursa|antalya|adana|konya|trabzon|samsun|kayseri|eskisehir|turkiye|mehmet|ahmet|mustafa|ayse|fatma|zeynep|emre|burak|password|admin|qwerty|dervis|kasa)[0-9!._-]{0,6}$/i;

/** Unbiased cryptographic random integer in [0, max) using rejection sampling. */
export function secureRandomInt(max: number): number {
  if (!Number.isInteger(max) || max <= 0) {
    throw new Error('max must be a positive integer');
  }
  const range = 0x1_0000_0000;
  const limit = range - (range % max);
  const buf = new Uint32Array(1);
  let value = 0;
  do {
    crypto.getRandomValues(buf);
    value = buf[0];
  } while (value >= limit);
  return value % max;
}

function filterAmbiguous(chars: string, exclude: boolean): string {
  if (!exclude) return chars;
  return [...chars].filter((c) => !AMBIGUOUS.has(c)).join('');
}

export function generateRandomPassword(options: RandomPasswordOptions): string {
  const length = Math.min(64, Math.max(8, Math.round(options.length)));
  const buckets: string[] = [];

  if (options.uppercase) buckets.push(filterAmbiguous(UPPER, options.excludeAmbiguous));
  if (options.lowercase) buckets.push(filterAmbiguous(LOWER, options.excludeAmbiguous));
  if (options.numbers) buckets.push(filterAmbiguous(DIGITS, options.excludeAmbiguous));
  if (options.symbols) buckets.push(filterAmbiguous(SYMBOLS, options.excludeAmbiguous));

  // Fallback to lowercase + digits if user toggled all off
  if (buckets.length === 0) {
    buckets.push(filterAmbiguous(LOWER, options.excludeAmbiguous));
    buckets.push(filterAmbiguous(DIGITS, options.excludeAmbiguous));
  }

  const fullPool = buckets.join('');
  const chars: string[] = [];

  // Guarantee at least one character from each selected bucket
  for (const bucket of buckets) {
    if (chars.length < length) {
      chars.push(bucket[secureRandomInt(bucket.length)]);
    }
  }
  while (chars.length < length) {
    chars.push(fullPool[secureRandomInt(fullPool.length)]);
  }

  // Fisher-Yates unbiased cryptographic shuffle
  for (let i = chars.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1);
    const tmp = chars[i];
    chars[i] = chars[j];
    chars[j] = tmp;
  }

  return chars.join('');
}

export function generatePassphrase(options: PassphraseOptions): string {
  const wordCount = Math.min(6, Math.max(3, Math.round(options.wordCount)));
  const list = options.lang === 'en' ? EN_WORDS : TR_WORDS;
  const parts: string[] = [];

  for (let i = 0; i < wordCount; i++) {
    let word = list[secureRandomInt(list.length)];
    if (options.capitalize) {
      word = word[0].toUpperCase() + word.slice(1);
    }
    parts.push(word);
    if (options.includeNumbers && i < wordCount - 1) {
      const num = 10 + secureRandomInt(90); // 10..99
      parts.push(String(num));
    }
  }

  return parts.join(options.separator);
}

function hasSequentialRun(str: string): boolean {
  const s = str.toLowerCase();
  const sequences = ['0123456789', '9876543210', 'abcdefghijklmnopqrstuvwxyz', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
  for (const seq of sequences) {
    for (let i = 0; i <= seq.length - 4; i++) {
      if (s.includes(seq.slice(i, i + 4))) return true;
    }
  }
  return false;
}

function formatCrackTime(seconds: number): { tr: string; en: string } {
  if (seconds < 0.01) return { tr: 'Anında (<0.01 sn)', en: 'Instant (<0.01s)' };
  if (seconds < 1) return { tr: `${seconds.toFixed(2)} saniye`, en: `${seconds.toFixed(2)} seconds` };
  if (seconds < 60) {
    const n = Math.max(1, Math.round(seconds));
    return { tr: `${n} saniye`, en: `${n} sec` };
  }
  const minutes = seconds / 60;
  if (minutes < 60) {
    const n = Math.round(minutes);
    return { tr: `${n} dakika`, en: `${n} min` };
  }
  const hours = minutes / 60;
  if (hours < 24) {
    const n = Math.round(hours);
    return { tr: `${n} saat`, en: `${n} hours` };
  }
  const days = hours / 24;
  if (days < 365) {
    const n = Math.round(days);
    return { tr: `${n} gün`, en: `${n} days` };
  }
  const years = days / 365.25;
  if (years < 1_000) {
    const n = Math.round(years);
    return { tr: `${n} yıl`, en: `${n} years` };
  }
  if (years < 1_000_000) {
    const n = Math.round(years / 1_000);
    return { tr: `${n} bin yıl`, en: `${n}k years` };
  }
  if (years < 1_000_000_000) {
    const n = Math.round(years / 1_000_000);
    return { tr: `${n} milyon yıl`, en: `${n}M years` };
  }
  if (years < 1_000_000_000_000) {
    const n = Math.round(years / 1_000_000_000);
    return { tr: `${n} milyar yıl`, en: `${n}B years` };
  }
  return { tr: 'Trilyonlarca yıl', en: 'Trillions of years' };
}

/**
 * Estimates real entropy & offline GPU cracking time (assuming 100 billion guesses/sec
 * on a dedicated RTX 4090 cracking rig against a fast hash).
 */
export function analyzePassword(password: string): PasswordAnalysis {
  if (!password) {
    return {
      entropyBits: 0,
      poolSize: 0,
      tier: 'weak',
      score: 0,
      crackSeconds: 0,
      crackTimeLabel: { tr: '0 saniye', en: '0 seconds' },
      warnings: ['short'],
    };
  }

  const warnings: PasswordAnalysis['warnings'] = [];
  const lower = password.toLowerCase().trim();

  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasDigit = /[0-9]/.test(password);
  const hasSymbol = /[^a-zA-Z0-9]/.test(password);

  let poolSize = 0;
  if (hasLower) poolSize += 26;
  if (hasUpper) poolSize += 26;
  if (hasDigit) poolSize += 10;
  if (hasSymbol) poolSize += 32;
  if (poolSize === 0) poolSize = 10;

  let rawEntropy = password.length * Math.log2(poolSize);

  // Detect passphrases separated by -, ., _ with >= 3 dictionary-like segments
  const segments = password.split(/[-._\s]+/).filter(Boolean);
  const isPassphraseShape = segments.length >= 3 && password.length >= 16;

  // Apply realistic attack-model penalties for human patterns
  if (COMMON_WEAK.has(lower)) {
    warnings.push('common');
    rawEntropy = Math.min(rawEntropy, 10);
  } else if (TURKISH_CITIES_AND_PATTERNS.test(lower)) {
    warnings.push('cityYear');
    rawEntropy = Math.min(rawEntropy, 26);
  }

  if (!isPassphraseShape && hasSequentialRun(password)) {
    warnings.push('sequential');
    rawEntropy *= 0.65;
  }

  if (/(.)\1{2,}/.test(password)) {
    warnings.push('repeated');
    rawEntropy *= 0.78;
  }

  // Unique character ratio check
  const uniqueChars = new Set(password).size;
  if (uniqueChars <= 3 && password.length >= 4) {
    rawEntropy = Math.min(rawEntropy, 14);
  }

  if (password.length < 10) {
    warnings.push('short');
  }

  const entropyBits = Math.max(0, Math.round(rawEntropy * 10) / 10);

  // Average keyspace search = 2^(entropy - 1) guesses at 1e11 guesses/sec (RTX 4090 cluster)
  const GUESSES_PER_SECOND = 1e11;
  const crackSeconds = entropyBits <= 1 ? 0 : Math.pow(2, entropyBits - 1) / GUESSES_PER_SECOND;

  let tier: StrengthTier;
  if (entropyBits < 40 || warnings.includes('common') || warnings.includes('cityYear')) {
    tier = 'weak';
  } else if (entropyBits < 65) {
    tier = 'fair';
  } else if (entropyBits < 95) {
    tier = 'strong';
  } else {
    tier = 'unbreakable';
  }

  const score = Math.min(100, Math.round((entropyBits / 115) * 100));

  return {
    entropyBits,
    poolSize,
    tier,
    score: tier === 'weak' ? Math.min(score, 28) : score,
    crackSeconds,
    crackTimeLabel: formatCrackTime(crackSeconds),
    warnings,
  };
}
