import { createDb } from '../src/db/client';
import { seedIfEmpty } from '../src/db/seed';
import { env } from '../src/lib/env';

const seeded = seedIfEmpty(createDb(env.databasePath));
console.log(seeded ? 'Demo data loaded.' : 'Database already has data; nothing changed.');
