export type VaultCategory = 'wifi' | 'identity' | 'finance' | 'developer' | 'general';

export interface VaultEntry {
  id: string;
  title: string;
  usernameOrNote: string;
  secret: string;
  category: VaultCategory;
  createdAt: string;
}

export interface EncryptedVaultFile {
  format: 'dervis-kasa-vault';
  version: 1;
  kdf: 'PBKDF2-SHA256';
  iterations: number;
  cipher: 'AES-256-GCM';
  salt: string; // base64 (16 bytes)
  iv: string; // base64 (12 bytes)
  ciphertext: string; // base64 (encrypted payload + 16-byte GCM auth tag)
  updatedAt: string;
}

export class VaultCryptoError extends Error {
  readonly code: 'INVALID_PASSPHRASE' | 'INVALID_FORMAT' | 'EMPTY_PASSPHRASE';

  constructor(code: 'INVALID_PASSPHRASE' | 'INVALID_FORMAT' | 'EMPTY_PASSPHRASE', message: string) {
    super(message);
    this.name = 'VaultCryptoError';
    this.code = code;
  }
}

export const PBKDF2_ITERATIONS = 310_000;
export const SALT_BYTES = 16;
export const IV_BYTES = 12;
export const DEMO_MASTER_PASSPHRASE = 'dervis-kasa-2026';

export function bytesToBase64(bytes: Uint8Array): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes).toString('base64');
  }
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function base64ToBytes(b64: string): Uint8Array {
  if (typeof Buffer !== 'undefined') {
    return new Uint8Array(Buffer.from(b64, 'base64'));
  }
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function bytesToHexPreview(b64: string, maxBytes = 6): string {
  try {
    const bytes = base64ToBytes(b64).slice(0, maxBytes);
    return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch {
    return '—';
  }
}

async function deriveAesKey(
  passphrase: string,
  salt: Uint8Array,
  iterations: number,
  usages: KeyUsage[],
): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey(
    'raw',
    enc.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey'],
  );

  // Copy into a clean ArrayBuffer-backed view for strict DOM BufferSource typing
  const saltBuf = new Uint8Array(salt.byteLength);
  saltBuf.set(salt);

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: saltBuf,
      iterations,
      hash: 'SHA-256',
    },
    baseKey,
    {
      name: 'AES-GCM',
      length: 256,
    },
    false,
    usages,
  );
}

export async function encryptVault(
  entries: VaultEntry[],
  passphrase: string,
  iterations = PBKDF2_ITERATIONS,
): Promise<EncryptedVaultFile> {
  if (!passphrase || passphrase.length < 4) {
    throw new VaultCryptoError('EMPTY_PASSPHRASE', 'Master passphrase must be at least 4 characters');
  }

  const salt = new Uint8Array(SALT_BYTES);
  const iv = new Uint8Array(IV_BYTES);
  crypto.getRandomValues(salt);
  crypto.getRandomValues(iv);

  const key = await deriveAesKey(passphrase, salt, iterations, ['encrypt']);
  const plaintext = new TextEncoder().encode(JSON.stringify({ entries }));

  const encryptedBuf = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    plaintext,
  );

  return {
    format: 'dervis-kasa-vault',
    version: 1,
    kdf: 'PBKDF2-SHA256',
    iterations,
    cipher: 'AES-256-GCM',
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(encryptedBuf)),
    updatedAt: new Date().toISOString(),
  };
}

export function validateVaultFile(raw: unknown): EncryptedVaultFile {
  if (!raw || typeof raw !== 'object') {
    throw new VaultCryptoError('INVALID_FORMAT', 'Vault JSON must be an object');
  }
  const obj = raw as Record<string, unknown>;
  if (
    obj.format !== 'dervis-kasa-vault' ||
    obj.version !== 1 ||
    obj.kdf !== 'PBKDF2-SHA256' ||
    obj.cipher !== 'AES-256-GCM' ||
    typeof obj.iterations !== 'number' ||
    obj.iterations < 10_000 ||
    typeof obj.salt !== 'string' ||
    typeof obj.iv !== 'string' ||
    typeof obj.ciphertext !== 'string'
  ) {
    throw new VaultCryptoError('INVALID_FORMAT', 'Unsupported or corrupted .dervisvault.json file');
  }
  return obj as unknown as EncryptedVaultFile;
}

export async function decryptVault(
  vaultFile: EncryptedVaultFile,
  passphrase: string,
): Promise<VaultEntry[]> {
  const valid = validateVaultFile(vaultFile);
  if (!passphrase) {
    throw new VaultCryptoError('INVALID_PASSPHRASE', 'Passphrase is required');
  }

  const salt = base64ToBytes(valid.salt);
  const iv = base64ToBytes(valid.iv);
  const ciphertext = base64ToBytes(valid.ciphertext);

  if (salt.byteLength !== SALT_BYTES || iv.byteLength !== IV_BYTES || ciphertext.byteLength < 16) {
    throw new VaultCryptoError('INVALID_FORMAT', 'Invalid cryptographic parameter sizes');
  }

  const key = await deriveAesKey(passphrase, salt, valid.iterations, ['decrypt']);

  const ivBuf = new Uint8Array(iv.byteLength);
  ivBuf.set(iv);
  const cipherBuf = new Uint8Array(ciphertext.byteLength);
  cipherBuf.set(ciphertext);

  try {
    const decryptedBuf = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: ivBuf },
      key,
      cipherBuf,
    );
    const decoded = new TextDecoder().decode(decryptedBuf);
    const parsed = JSON.parse(decoded) as { entries?: VaultEntry[] };
    if (!parsed || !Array.isArray(parsed.entries)) {
      throw new VaultCryptoError('INVALID_FORMAT', 'Decrypted vault payload is malformed');
    }
    return parsed.entries;
  } catch (err) {
    if (err instanceof VaultCryptoError) throw err;
    throw new VaultCryptoError(
      'INVALID_PASSPHRASE',
      'AES-256-GCM authentication failed — wrong master passphrase or modified vault',
    );
  }
}

export function createDemoEntries(lang: 'tr' | 'en'): VaultEntry[] {
  const now = new Date().toISOString();
  if (lang === 'en') {
    return [
      {
        id: 'demo-wifi',
        title: 'Home Fiber Wi-Fi (5GHz)',
        usernameOrNote: 'SSID: Dervis_5G · Router: 192.168.1.1',
        secret: 'k4Rt@l!74-Zeytin#92$Bulut',
        category: 'wifi',
        createdAt: now,
      },
      {
        id: 'demo-edevlet',
        title: 'Gov Portal 2FA Backup Codes',
        usernameOrNote: 'Offline recovery codes (keep local)',
        secret: 'EDV-8492-KQ7X / EDV-3109-M8PL',
        category: 'identity',
        createdAt: now,
      },
      {
        id: 'demo-bank',
        title: 'Bank Customer Security Note',
        usernameOrNote: 'Customer ID: 48291044 · Branch #142',
        secret: 'Bnk$93!mV2#qL8*pR4@xN',
        category: 'finance',
        createdAt: now,
      },
      {
        id: 'demo-ssh',
        title: 'Production Server SSH Passphrase',
        usernameOrNote: 'root@10.0.42.8 · Ed25519 key',
        secret: 'falcon-83-quartz-47-prism-19',
        category: 'developer',
        createdAt: now,
      },
    ];
  }
  return [
    {
      id: 'demo-wifi',
      title: 'Ev Fiber Wi-Fi Şifresi (5GHz)',
      usernameOrNote: 'SSID: Dervis_5G · Modem: 192.168.1.1',
      secret: 'k4Rt@l!74-Zeytin#92$Bulut',
      category: 'wifi',
      createdAt: now,
    },
    {
      id: 'demo-edevlet',
      title: 'e-Devlet 2FA Yedek Kodları',
      usernameOrNote: 'Çevrimdışı kurtarma kodları (buluta yükleme)',
      secret: 'EDV-8492-KQ7X / EDV-3109-M8PL',
      category: 'identity',
      createdAt: now,
    },
    {
      id: 'demo-bank',
      title: 'Banka Müşteri Güvenlik Notu',
      usernameOrNote: 'Müşteri No: 48291044 · Kadıköy Şubesi',
      secret: 'Bnk$93!mV2#qL8*pR4@xN',
      category: 'finance',
      createdAt: now,
    },
    {
      id: 'demo-ssh',
      title: 'Sunucu SSH Anahtar Parolası',
      usernameOrNote: 'root@10.0.42.8 · Ed25519 özel anahtar',
      secret: 'kartal-74-zeytin-29-bulut',
      category: 'developer',
      createdAt: now,
    },
  ];
}
