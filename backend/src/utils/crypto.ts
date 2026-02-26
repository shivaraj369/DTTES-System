import bcrypt from 'bcrypt';
import crypto from 'crypto';

const SALT_ROUNDS = 10;

export const hashPassword = async (password: string): Promise<string> => {
  return bcrypt.hash(password, SALT_ROUNDS);
};

export const comparePassword = async (
  password: string,
  hash: string
): Promise<boolean> => {
  return bcrypt.compare(password, hash);
};

/**
 * Generate SHA-256 hash for blockchain-style chaining
 * Combines record data with previous hash to create tamper-proof chain
 */
export const generateBlockchainHash = (data: any, previousHash: string | null = null): string => {
  const jsonData = typeof data === 'string' ? data : JSON.stringify(data);
  const chainedData = previousHash ? `${jsonData}${previousHash}` : jsonData;
  return crypto.createHash('sha256').update(chainedData).digest('hex');
};

/**
 * Verify blockchain hash integrity
 * Checks if current hash matches the hash of data + previous_hash
 */
export const verifyBlockchainHash = (
  data: any,
  currentHash: string,
  previousHash: string | null
): boolean => {
  const expectedHash = generateBlockchainHash(data, previousHash);
  return expectedHash === currentHash;
};

/**
 * Verify chain integrity from a record to the beginning
 * Returns true if all hashes in the chain are valid
 */
export const verifyChainIntegrity = async (
  records: Array<{ data: any; hash: string; previous_hash: string | null }>,
  previousHash: string | null = null
): Promise<boolean> => {
  if (records.length === 0) return true;

  const firstRecord = records[0];
  const isFirstValid = verifyBlockchainHash(firstRecord.data, firstRecord.hash, previousHash);

  if (!isFirstValid) return false;

  for (let i = 1; i < records.length; i++) {
    const current = records[i];
    const previous = records[i - 1];
    const isValid = verifyBlockchainHash(current.data, current.hash, previous.hash);
    if (!isValid) return false;
  }

  return true;
};
