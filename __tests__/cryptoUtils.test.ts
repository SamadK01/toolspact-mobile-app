import {
  md5,
  sha1,
  sha256,
  sha512,
  utf8ToBase64,
  base64ToUtf8,
  isValidBase64,
  utf8ByteLength,
} from '../src/utils/cryptoUtils';

describe('cryptoUtils', () => {
  test('computes standard RFC/NIST test vectors for "abc"', () => {
    expect(md5('abc')).toBe('900150983cd24fb0d6963f7d28e17f72');
    expect(sha1('abc')).toBe('a9993e364706816aba3e25717850c26c9cd0d89d');
    expect(sha256('abc')).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'
    );
    expect(sha512('abc')).toBe(
      'ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f'
    );
  });

  test('computes standard hashes for UTF-8 strings', () => {
    expect(md5('Hello 🚀')).toBe('a95ba568c5d799d6b059bb093cae8dd3');
    expect(sha1('Hello 🚀')).toBe('2bf11f9a334bc0e6fab7a4d88e311994fff29dfe');
    expect(sha256('Hello 🚀')).toBe(
      '67b3204eb8177cbbcd5b36acb566e851df579e0d70dde0314563706d066be07b'
    );
    expect(sha512('Hello 🚀')).toBe(
      'e42874a281cb4790bea8e0bb47f6f7c506c9cf8f0f963232e2f6f7bfec6b238a673f67316946b3d1556146e82be6575991f29b2fb00e000be019f76ddc602474'
    );
  });

  test('encodes and decodes UTF-8 Base64 and rejects invalid strings', () => {
    const sample = 'ToolsPact 🚀 — سلام';
    const encoded = utf8ToBase64(sample);
    expect(isValidBase64(encoded)).toBe(true);
    expect(base64ToUtf8(encoded)).toBe(sample);
    expect(isValidBase64('not valid base64!!')).toBe(false);
    expect(() => base64ToUtf8('not valid base64!!')).toThrow();
  });

  test('computes exact UTF-8 byte lengths for ASCII, Urdu, and emojis', () => {
    expect(utf8ByteLength('abc')).toBe(3);
    expect(utf8ByteLength('🚀')).toBe(4);
    expect(utf8ByteLength('Hello 🚀')).toBe(10);
    expect(utf8ByteLength('سلام')).toBe(8);
  });
});
