import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { getUserDataPath } from '../db/index';

const ALGORITHM = 'aes-256-gcm';

function getEncryptionKey(): Buffer {
  const userData = getUserDataPath();
  const keyPath = path.join(userData, 'secret.key');
  
  if (fs.existsSync(keyPath)) {
    return fs.readFileSync(keyPath);
  }
  
  const key = crypto.randomBytes(32);
  fs.writeFileSync(keyPath, key);
  return key;
}

export function encryptSecret(text: string): string {
  if (!text) return text;
  try {
    const iv = crypto.randomBytes(12);
    const key = getEncryptionKey();
    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
    
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    const authTag = cipher.getAuthTag();
    
    // Format: iv:authTag:encryptedData
    return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
  } catch (e) {
    console.error('Encryption failed', e);
    return text;
  }
}

export function decryptSecret(text: string): string {
  if (!text || !text.includes(':')) return text;
  try {
    const parts = text.split(':');
    if (parts.length !== 3) return text;
    
    const [ivHex, authTagHex, encryptedHex] = parts;
    const key = getEncryptionKey();
    
    const decipher = crypto.createDecipheriv(ALGORITHM, key, Buffer.from(ivHex, 'hex'));
    decipher.setAuthTag(Buffer.from(authTagHex, 'hex'));
    
    let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (e) {
    console.error('Decryption failed', e);
    return text;
  }
}
