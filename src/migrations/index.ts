import * as migration_20261212_154902_initial from './20261212_154902_initial';

export const migrations = [
  {
    up: migration_20261212_154902_initial.up,
    down: migration_20261212_154902_initial.down,
    name: '20261212_154902_initial'
  },
];
