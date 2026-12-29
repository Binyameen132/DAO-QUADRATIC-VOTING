/**
 * Cryptographic SHA-256 Hashing Module using the native Web Crypto API.
 * Works in both modern browsers (Vite) and Node.js (>=18) without external libraries.
 */

const textEncoder = new TextEncoder();

function getSubtleCrypto() {
  const cryptoObj = globalThis.crypto;
  if (!cryptoObj || !cryptoObj.subtle) {
    throw new Error('Web Crypto API (crypto.subtle) is not available in this environment.');
  }
  return cryptoObj.subtle;
}

export function bytesToHex(bytes) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let hex = '';
  for (let i = 0; i < arr.length; i += 1) {
    hex += arr[i].toString(16).padStart(2, '0');
  }
  return hex;
}

export function hexToBytes(hex) {
  if (typeof hex !== 'string' || hex.length % 2 !== 0 || !/^[0-9a-fA-F]*$/.test(hex)) {
    throw new Error('Invalid hexadecimal string.');
  }
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.slice(i, i + 2), 16);
  }
  return bytes;
}

/**
 * Constant-time-style byte-level comparison of two hex digests.
 */
export function compareHexDigests(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) {
    return false;
  }
  const bytesA = hexToBytes(a);
  const bytesB = hexToBytes(b);
  let diff = 0;
  for (let i = 0; i < bytesA.length; i += 1) {
    diff |= bytesA[i] ^ bytesB[i];
  }
  return diff === 0;
}

export async function sha256Bytes(bytes) {
  if (!(bytes instanceof Uint8Array)) {
    throw new TypeError('sha256Bytes expects a Uint8Array.');
  }
  const subtle = getSubtleCrypto();
  const digest = await subtle.digest('SHA-256', bytes);
  return bytesToHex(new Uint8Array(digest));
}

export async function sha256(data) {
  if (typeof data !== 'string') {
    throw new TypeError('sha256 expects a string input.');
  }
  return sha256Bytes(textEncoder.encode(data));
}

/**
 * Domain-separated leaf hash: SHA256(0x00 || UTF8(serializedRecord))
 */
export async function hashLeaf(serializedRecord) {
  if (typeof serializedRecord !== 'string') {
    throw new TypeError('hashLeaf expects a serialized string.');
  }
  const payload = textEncoder.encode(serializedRecord);
  const prefixed = new Uint8Array(1 + payload.length);
  prefixed[0] = 0x00;
  prefixed.set(payload, 1);
  return sha256Bytes(prefixed);
}

/**
 * Domain-separated internal node hash: SHA256(0x01 || leftBytes || rightBytes)
 */
export async function hashInternalNode(leftHex, rightHex) {
  const left = hexToBytes(leftHex);
  const right = hexToBytes(rightHex);
  const prefixed = new Uint8Array(1 + left.length + right.length);
  prefixed[0] = 0x01;
  prefixed.set(left, 1);
  prefixed.set(right, 1 + left.length);
  return sha256Bytes(prefixed);
}
