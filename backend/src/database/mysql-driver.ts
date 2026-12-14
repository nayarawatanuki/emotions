import mysql from 'mysql2';
import type { Pool, PoolOptions } from 'mysql2';

export const mysqlDriver: { createPool(options: PoolOptions): Pool } = {
  createPool(options: PoolOptions): Pool {
    const pool = mysql.createPool(options);
    pool.on('connection', (connection) => {
      connection.query("SET SESSION time_zone = '+00:00'", (error) => {
        if (error) connection.destroy();
      });
    });
    return pool;
  },
};
