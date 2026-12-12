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
}
if (production) {
    const required = ['DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASSWORD', 'DB_CA_FILE'];
    for (const name of required) {
        if (!process.env[name]) throw new Error(`Missing database setting: ${name}`);
    }
    const { readFileSync } = require('node:fs');
    const { connect, isIP } = require('node:net');
    const address = process.env.DB_HOST;
    const serverName = process.env.DB_TLS_SERVER_NAME || address;
    if (isIP(serverName)) {
        throw new Error('DB_TLS_SERVER_NAME must match the DNS identity in the MySQL certificate');
    }

    const port = 3306;
    module.exports = {
        dialect: 'mysql',
        host: serverName,
        port,
        database: process.env.DB_NAME,
        username: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        dialectOptions: {
            // Use the private address for TCP and the certificate name for TLS.
            ...(serverName === address ? {} : { stream: () => connect({ host: address, port }) }),
            ssl: {
                ca: readFileSync(process.env.DB_CA_FILE, 'utf8'),
                rejectUnauthorized: true,
                verifyIdentity: true,
            },
        },
        define: localConfig.define,
        logging: false,
    };
} else {
    module.exports = localConfig;
}
