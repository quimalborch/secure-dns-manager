import crypto from 'crypto';

const algorithm = 'aes-256-cbc';
const ivLength = 16;
const saltLength = 16;

export function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

export function deriveKey(password: string, salt: Buffer): Buffer {
  return crypto.pbkdf2Sync(password, salt, 100000, 32, 'sha256');
}

export function encrypt(text: string, password: string): string {
  const salt = crypto.randomBytes(saltLength);
  const key = deriveKey(password, salt);
  const iv = crypto.randomBytes(ivLength);
  const cipher = crypto.createCipheriv(algorithm, key, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return salt.toString('hex') + ':' + iv.toString('hex') + ':' + encrypted;
}

export function decrypt(text: string, password: string): string {
  const parts = text.split(':');
  if (parts.length !== 3) {
    console.error('Invalid encrypted text format:', text);
    throw new Error('Invalid encrypted text format');
  }
  const salt = Buffer.from(parts[0], 'hex');
  const iv = Buffer.from(parts[1], 'hex');
  const encryptedText = Buffer.from(parts[2], 'hex');
  
  if (iv.length !== ivLength) {
    console.error('Invalid IV length:', iv.length);
    throw new Error('Invalid IV length');
  }

  const key = deriveKey(password, salt);
  const decipher = crypto.createDecipheriv(algorithm, key, iv);
  let decrypted = decipher.update(encryptedText);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  return decrypted.toString();
}

