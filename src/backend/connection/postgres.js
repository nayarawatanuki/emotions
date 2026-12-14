const { readFileSync } = require('node:fs');

const schema = 'emotions_legacy';
const required = ['PGHOST', 'PGPORT', 'PGDATABASE', 'PGUSER', 'PGPASSWORD', 'PGSSLROOTCERT'];

function postgresConfig(env = process.env) {
    for (const name of required) {
        if (!env[name]) throw new Error(`Missing PostgreSQL setting: ${name}`);
    }

    const port = Number(env.PGPORT);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error('PGPORT must be a valid TCP port');
    }

    return {
        dialect: 'postgres',
        host: env.PGHOST,
        port,
        database: env.PGDATABASE,
        username: env.PGUSER,
        password: env.PGPASSWORD,
        define: { schema, timestamps: true },
        migrationStorageTableSchema: schema,
        dialectOptions: { ssl: { ca: readFileSync(env.PGSSLROOTCERT, 'utf8'), rejectUnauthorized: true } },
        logging: false,
    };
}

module.exports = { postgresConfig, schema };
