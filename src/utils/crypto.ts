/**
 * Optional AES-GCM password-protected JSON backup using Web Crypto API.
 */

const BACKUP_FORMAT = 'zero-multas-backup-v1';

interface PlainBackupEnvelope {
  format: typeof BACKUP_FORMAT;
  encrypted: false;
  exportedAt: string;
  payload: unknown;
}

interface EncryptedBackupEnvelope {
  format: typeof BACKUP_FORMAT;
  encrypted: true;
  exportedAt: string;
  salt: string;
  iv: string;
  ciphertext: string;
}

function toBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromBase64(str: string): Uint8Array {
  const binary = atob(str);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as BufferSource,
      iterations: 100000,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function createBackupJson(payload: unknown, password?: string): Promise<string> {
  const exportedAt = new Date().toISOString();
  if (!password || !password.trim()) {
    const envelope: PlainBackupEnvelope = {
      format: BACKUP_FORMAT,
      encrypted: false,
      exportedAt,
      payload,
    };
    return JSON.stringify(envelope, null, 2);
  }

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password.trim(), salt);
  const encoded = new TextEncoder().encode(JSON.stringify(payload));
  const cipherBuffer = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: iv as BufferSource },
    key,
    encoded
  );

  const envelope: EncryptedBackupEnvelope = {
    format: BACKUP_FORMAT,
    encrypted: true,
    exportedAt,
    salt: toBase64(salt),
    iv: toBase64(iv),
    ciphertext: toBase64(new Uint8Array(cipherBuffer)),
  };
  return JSON.stringify(envelope, null, 2);
}

export function isEncryptedBackup(rawJson: string): boolean {
  try {
    const parsed = JSON.parse(rawJson);
    return parsed?.format === BACKUP_FORMAT && parsed?.encrypted === true;
  } catch {
    return false;
  }
}

export async function parseBackupJson(rawJson: string, password?: string): Promise<unknown> {
  const parsed = JSON.parse(rawJson) as PlainBackupEnvelope | EncryptedBackupEnvelope;
  if (!parsed || parsed.format !== BACKUP_FORMAT) {
    throw new Error('Arquivo de backup não reconhecido. Use um backup exportado pelo Protocolo Zero Multas.');
  }

  if (!parsed.encrypted) {
    return parsed.payload;
  }

  if (!password || !password.trim()) {
    throw new Error('Este backup está protegido por senha. Digite a senha usada ao exportar.');
  }

  try {
    const salt = fromBase64(parsed.salt);
    const iv = fromBase64(parsed.iv);
    const ciphertext = fromBase64(parsed.ciphertext);
    const key = await deriveKey(password.trim(), salt);
    const plainBuffer = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: iv as BufferSource },
      key,
      ciphertext as BufferSource
    );
    const text = new TextDecoder().decode(plainBuffer);
    return JSON.parse(text);
  } catch {
    throw new Error('Senha incorreta ou arquivo de backup corrompido.');
  }
}
