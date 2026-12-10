/**
 * Version-модуль обслуживает presentation-контракт для вывода версии пакета.
 *
 * Здесь допустимы:
 * - распознавание version-флагов;
 * - сборка стабильного текстового ответа для CLI;
 * - чтение package metadata без запуска SDK runtime.
 *
 * Здесь не должно быть bootstrap-инициализации, gRPC wiring или логики
 * SDK-команд.
 */

import packageJson from '../../../package.json';

type VersionOptions = {
  version?: unknown;
};

export const cliName =
  't-invest-node-sdk' satisfies keyof typeof packageJson.bin;
export const cliVersion = packageJson.version;

export function isVersionRequested(options: VersionOptions): boolean {
  return options.version === true;
}

export function renderVersionInfo(): string {
  return `${cliName} ${cliVersion}\n`;
}
