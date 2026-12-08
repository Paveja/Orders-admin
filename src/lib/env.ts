import path from 'node:path';

export const env = {
  get isProduction() {
    return process.env.NODE_ENV === 'production';
  },
  get databasePath() {
    const configured = process.env.DATABASE_PATH ?? './data/app.db';
    return configured === ':memory:'
      ? configured
      : path.resolve(/* turbopackIgnore: true */ process.cwd(), configured);
  },
  get seedOnEmpty() {
    const flag = process.env.SEED_ON_EMPTY;
    return flag ? flag === 'true' : !this.isProduction;
  },
};
