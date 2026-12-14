const assert = require('node:assert/strict');
const { test } = require('node:test');
const { Sequelize } = require('sequelize');
const { postgresConfig, schema } = require('../src/backend/connection/postgres');

test('PostgreSQL deployment requires a CA and a valid port', () => {
    assert.throws(() => postgresConfig({}), /PGHOST/);
    const env = {
        PGHOST: 'postgres.example.invalid',
        PGPORT: '5432',
        PGDATABASE: 'test',
        PGUSER: 'fixture',
        PGPASSWORD: 'fixture',
    };
    assert.throws(() => postgresConfig(env), /PGSSLROOTCERT/);
    assert.throws(() => postgresConfig({ ...env, PGPORT: 'x', PGSSLROOTCERT: __filename }), /PGPORT/);

    const config = postgresConfig({ ...env, PGSSLROOTCERT: __filename });
    assert.equal(config.dialectOptions.ssl.rejectUnauthorized, true);
    assert.equal(config.define.schema, schema);
    assert.equal(config.migrationStorageTableSchema, schema);
});

test('all legacy models use the environment schema', async () => {
    const db = new Sequelize('test', 'fixture', 'fixture', {
        dialect: 'postgres',
        define: { schema },
        logging: false,
    });
    try {
        for (const name of ['Kid', 'Administrator', 'Activity', 'Result', 'Reward']) {
            require('../src/backend/models/' + name).init(db);
        }
        for (const model of Object.values(db.models)) {
            model.associate?.(db.models);
            assert.equal(model.getTableName().schema, schema);
        }
    } finally {
        await db.close();
    }
});
