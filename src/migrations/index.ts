import * as migration_20261230_040906_awal from './20261230_040906_awal';

export const migrations = [
  {
    up: migration_20261230_040906_awal.up,
    down: migration_20261230_040906_awal.down,
    name: '20261230_040906_awal'
  },
];
