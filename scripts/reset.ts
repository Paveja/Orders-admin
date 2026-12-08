import { rmSync } from 'node:fs';
import { createDb } from '../src/db/client';
import { seed } from '../src/db/seed';
import { env } from '../src/lib/env';

if (env.isProduction) throw new Error('Refusing to reset a production database.');

for (const suffix of ['', '-wal', '-shm']) rmSync(`${env.databasePath}${suffix}`, { force: true });
seed(createDb(env.databasePath));
console.log('Database reset with demo data.');
