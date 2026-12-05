import * as migration_20261119_195247_initial from './20261119_195247_initial';
import * as migration_20261124_163300_ajuste_velocidad_carrusel from './20261124_163300_ajuste_velocidad_carrusel';
import * as migration_20261124_192642_ajuste_fotos_estilo from './20261124_192642_ajuste_fotos_estilo';
import * as migration_20261201_170638_ajuste_portadas_festivo from './20261201_170638_ajuste_portadas_festivo';

export const migrations = [
  {
    up: migration_20261119_195247_initial.up,
    down: migration_20261119_195247_initial.down,
    name: '20261119_195247_initial',
  },
  {
    up: migration_20261124_163300_ajuste_velocidad_carrusel.up,
    down: migration_20261124_163300_ajuste_velocidad_carrusel.down,
    name: '20261124_163300_ajuste_velocidad_carrusel',
  },
  {
    up: migration_20261124_192642_ajuste_fotos_estilo.up,
    down: migration_20261124_192642_ajuste_fotos_estilo.down,
    name: '20261124_192642_ajuste_fotos_estilo',
  },
  {
    up: migration_20261201_170638_ajuste_portadas_festivo.up,
    down: migration_20261201_170638_ajuste_portadas_festivo.down,
    name: '20261201_170638_ajuste_portadas_festivo'
  },
];
