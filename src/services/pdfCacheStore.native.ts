import { Directory, File, Paths } from 'expo-file-system';
import CryptoJS from 'crypto-js';
import { storage } from '@/lib/storage';

/**
 * Almacenamiento offline CIFRADO de boletas y documentos laborales en nativo (M016.1).
 *
 * - Cada PDF descargado se cifra con AES-256 (CryptoJS) usando una clave aleatoria
 *   de 256 bits custodiada exclusivamente en SecureStore (Keychain/Keystore).
 * - Los archivos en reposo se guardan como `doc-{fileId}.pdf.enc` (nunca PDF plano).
 * - Al leer, se descifra temporalmente en `Paths.cache/nova-connect/pdf` para el visor.
 * - Al cerrar sesión (`clear()`), se eliminan cifrados, temporales y la clave en SecureStore.
 */

const OFFLINE_DIRECTORY = new Directory(
  Paths.document,
  'nova-connect',
  'pdf-offline',
);

const TEMP_DECRYPT_DIRECTORY = new Directory(
  Paths.cache,
  'nova-connect',
  'pdf',
);

const CACHE_KEY_STORAGE = 'nova-connect.pdfCacheKey';

const encryptedFileNameFor = (fileId: number) => `doc-${fileId}.pdf.enc`;
const legacyFileNameFor = (fileId: number) => `doc-${fileId}.pdf`;

async function getOrCreateCacheKey(): Promise<string> {
  const existing = await storage.getItem(CACHE_KEY_STORAGE);
  if (existing && existing.length >= 32) return existing;
  const generated = CryptoJS.lib.WordArray.random(32).toString(CryptoJS.enc.Hex);
  await storage.setItem(CACHE_KEY_STORAGE, generated);
  return generated;
}

export function encryptedFileFor(fileId: number): File {
  return new File(OFFLINE_DIRECTORY, encryptedFileNameFor(fileId));
}

export function fileFor(fileId: number): File {
  return new File(OFFLINE_DIRECTORY, legacyFileNameFor(fileId));
}

export function ensureDirectory(): Directory {
  OFFLINE_DIRECTORY.create({ intermediates: true, idempotent: true });
  return OFFLINE_DIRECTORY;
}

/** Cifra un archivo PDF temporal y lo almacena protegido en `pdf-offline`. */
export async function storeEncryptedFromUri(
  fileId: number,
  sourceUri: string,
): Promise<void> {
  ensureDirectory();
  const key = await getOrCreateCacheKey();
  const source = new File(sourceUri);
  const base64 = await source.base64();
  const cipherText = CryptoJS.AES.encrypt(base64, key).toString();
  const target = encryptedFileFor(fileId);
  target.create({ intermediates: true, overwrite: true });
  target.write(cipherText);

  // Eliminar cualquier copia legacy sin cifrar si existía
  const legacy = fileFor(fileId);
  if (legacy.exists) legacy.delete();
}

/** Indica si el documento esta guardado (cifrado o legacy) para verse sin conexion. */
export async function isStored(fileId: number): Promise<boolean> {
  try {
    return encryptedFileFor(fileId).exists || fileFor(fileId).exists;
  } catch {
    return false;
  }
}

/**
 * Devuelve una ruta local legible por el visor del sistema.
 * Si el archivo está cifrado, lo descifra a un archivo temporal en caché.
 */
export async function read(fileId: number): Promise<string | null> {
  try {
    const enc = encryptedFileFor(fileId);
    if (enc.exists) {
      const key = await storage.getItem(CACHE_KEY_STORAGE);
      if (!key) return null;
      const cipherText = await enc.text();
      const base64 = CryptoJS.AES.decrypt(cipherText, key).toString(
        CryptoJS.enc.Utf8,
      );
      if (!base64) return null;
      TEMP_DECRYPT_DIRECTORY.create({ intermediates: true, idempotent: true });
      const tempOut = new File(TEMP_DECRYPT_DIRECTORY, `doc-${fileId}.pdf`);
      tempOut.create({ intermediates: true, overwrite: true });
      tempOut.write(base64, { encoding: 'base64' });
      return tempOut.uri;
    }

    const legacy = fileFor(fileId);
    return legacy.exists ? legacy.uri : null;
  } catch {
    return null;
  }
}

/** Elimina un documento del almacen offline. */
export async function remove(fileId: number): Promise<void> {
  try {
    const enc = encryptedFileFor(fileId);
    if (enc.exists) enc.delete();
    const legacy = fileFor(fileId);
    if (legacy.exists) legacy.delete();
    const tempOut = new File(TEMP_DECRYPT_DIRECTORY, `doc-${fileId}.pdf`);
    if (tempOut.exists) tempOut.delete();
  } catch {
    // Sin efecto
  }
}

/** Libera todo el espacio ocupado por los documentos offline y destruye la clave de cifrado. */
export async function clear(): Promise<void> {
  try {
    if (OFFLINE_DIRECTORY.exists) OFFLINE_DIRECTORY.delete();
    if (TEMP_DECRYPT_DIRECTORY.exists) TEMP_DECRYPT_DIRECTORY.delete();
    await storage.removeItem(CACHE_KEY_STORAGE);
    ensureDirectory();
  } catch {
    // Sin efecto
  }
}

/** Identificadores de los documentos guardados sin conexion. */
export async function list(): Promise<number[]> {
  try {
    ensureDirectory();
    const entries = OFFLINE_DIRECTORY.list();
    const ids = new Set<number>();
    for (const entry of entries) {
      if (!(entry instanceof File)) continue;
      const match = /^doc-(\d+)\.pdf(?:\.enc)?$/.exec(entry.name);
      if (!match) continue;
      const id = Number(match[1]);
      if (Number.isInteger(id) && id > 0) ids.add(id);
    }
    return Array.from(ids);
  } catch {
    return [];
  }
}
