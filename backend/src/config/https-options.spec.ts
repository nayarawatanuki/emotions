import { readHttpsOptions } from './https-options.js';

describe('native HTTPS configuration', () => {
  it('preserves plain HTTP for local development', async () => {
    await expect(readHttpsOptions({ AUTH_ENABLED: 'true', AUTH_ORIGIN: 'http://127.0.0.1:4173' }))
      .resolves.toBeUndefined();
  });

  it('requires a certificate and key for HTTPS authentication', async () => {
    await expect(readHttpsOptions({ AUTH_ENABLED: 'true', AUTH_ORIGIN: 'https://emotions.example' }))
      .rejects.toThrow('certificado e chave');
  });

  it('rejects relative or incomplete certificate configuration', async () => {
    await expect(readHttpsOptions({ TLS_CERT_FILE: 'certificate.pem', TLS_KEY_FILE: '/tmp/key.pem' }))
      .rejects.toThrow('arquivos absolutos');
    await expect(readHttpsOptions({ TLS_CERT_FILE: '/tmp/certificate.pem' }))
      .rejects.toThrow('certificado e chave');
  });

  it('rejects HTTP session origins when a TLS pair is configured', async () => {
    await expect(readHttpsOptions({
      TLS_CERT_FILE: '/tmp/certificate.pem', TLS_KEY_FILE: '/tmp/key.pem',
      AUTH_ENABLED: 'true', AUTH_ORIGIN: 'http://127.0.0.1:4173',
    })).rejects.toThrow('protocolo https');
  });
});
