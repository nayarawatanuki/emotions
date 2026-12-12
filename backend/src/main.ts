import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { configureApp } from './config/configure-app.js';
import { readHttpsOptions } from './config/https-options.js';
import { readEnvironment } from './config/environment.js';

async function startAPI() {
  const environment = readEnvironment(process.env);
  const httpsOptions = await readHttpsOptions(process.env);
  const app = await NestFactory.create<NestExpressApplication>(
    AppModule.register(process.env),
    {
      bodyParser: false,
      abortOnError: false,
      ...(httpsOptions ? { httpsOptions } : {}),
    },
  );

  configureApp(app);
  app.enableShutdownHooks();
  await app.listen(environment.port, environment.host);
}

try {
  await startAPI();
} catch {
  Logger.error(
    'Não foi possível iniciar a API. Verifique as configurações, a porta e a conexão com o banco, se habilitada.',
    'APIStartup',
  );
  process.exitCode = 1;
}
