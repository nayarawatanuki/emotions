const production = process.env.NODE_ENV === 'production';

const localConfig = {
    dialect: 'mysql',
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    username: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || 'emotions',
    define: {
        timezone: 'UTC-03:00',
        timestamps: true,
    },
};

const dialect = process.env.DB_DIALECT || 'mysql';
if (!['mysql', 'postgres'].includes(dialect)) throw new Error('Unsupported DB_DIALECT');

if (dialect === 'postgres') {
    module.exports = require('./postgres').postgresConfig();
} else if (production) {
    throw new Error('Production requires DB_DIALECT=postgres');
} else {
    module.exports = localConfig;
}
