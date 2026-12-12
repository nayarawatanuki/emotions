import { readFile } from 'node:fs/promises';
import { isAbsolute } from 'node:path';

export async function readHttpsOptions(source: NodeJS.ProcessEnv) {
  const { TLS_CERT_FILE: certFile, TLS_KEY_FILE: keyFile, AUTH_ORIGIN: origin } = source;
  const required = source.AUTH_ENABLED === 'true' && origin?.startsWith('https://');
  if (!certFile && !keyFile && !required) return undefined;
  if (!certFile || !keyFile || !isAbsolute(certFile) || !isAbsolute(keyFile))
    throw new Error('HTTPS exige arquivos absolutos de certificado e chave.');
  if (source.AUTH_ENABLED === 'true' && !required)
    throw new Error('HTTPS exige AUTH_ORIGIN com o protocolo https.');
  const [cert, key] = await Promise.all([readFile(certFile), readFile(keyFile)]);
  return { cert, key, minVersion: 'TLSv1.2' as const };
}
