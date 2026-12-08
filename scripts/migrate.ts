import { createDb } from '../src/db/client';
import { env } from '../src/lib/env';

createDb(env.databasePath);
console.log(`Database is up to date: ${env.databasePath}`);
