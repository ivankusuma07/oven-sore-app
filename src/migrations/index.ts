import * as migration_20261230_040906_awal from './20261230_040906_awal';
import * as migration_20261230_065827_kas from './20261230_065827_kas';

export const migrations = [
  {
    up: migration_20261230_040906_awal.up,
    down: migration_20261230_040906_awal.down,
    name: '20261230_040906_awal',
  },
  {
    up: migration_20261230_065827_kas.up,
    down: migration_20261230_065827_kas.down,
    name: '20261230_065827_kas'
  },
];
