# Политика жизненности кода

> Type: Policy. Точки входа и источники контрактов, которые нужно учитывать при аудите SDK.

Категории кода, основания для сохранения и условия удаления описаны в общем стандарте. [Политика жизненности кода](https://woodger.org/ru/development/code-liveness-policy)

## Production graph и test graph

### Production Graph

Production graph начинается от runtime entrypoints и рабочих связей проекта:

- `package.json` `main`, `types`, `exports` и runtime scripts;
- `src/index.ts`;
- `src/bootstrap/t-invest-node-sdk.ts`;
- SDK internals, middleware, channel/client creation в `src/infrastructure/transport/grpc`;
- CLI entrypoint в `src/bootstrap/index.ts`, CLI mechanics в `src/bootstrap/cli/**`, reusable CLI guards в `src/bootstrap/args`, registered handlers в `src/bootstrap/commands`, если они связаны через `package.json` `bin`;
- proto generation entrypoint в `src/bootstrap/commands/compile-proto/cli.ts` и `src/bootstrap/proto/compile-proto.ts`, если он связан через CLI registry;
- unary quota configuration и limiter runtime;
- `contracts/*.proto`;
- `src/bootstrap/generated-exports.ts` и generated modules, если они экспортируются модулем.

### Test Graph

Test graph начинается от `*.test.ts` и `package.json` `test` script, который вызывает test runner `fwa`. [Тестовый контур SDK](./testing-policy.md#как-запускать-тесты)

## Сгенерированный код контрактов

Код получен из `contracts/*.proto` и воспроизводится proto workflow.

Признаки:

- находится в `src/generated/**` или `dist/generated/**`;
- соответствует proto contract;
- используется generated exports или public API.

Решение: `keep`, если source proto и exports актуальны.

Не чистите generated code вручную как обычный handwritten code. Если он устарел, исправьте proto workflow или source contracts.

## Чеклист аудита

При аудите SDK проверьте также поле `types` в `package.json`, сгенерированные экспорты и процесс работы с proto. Реэкспорты из `src/index.ts` и `src/bootstrap/generated-exports.ts` проверяйте на принадлежность к поддерживаемому API SDK. [Общий чеклист аудита](https://woodger.org/ru/development/code-liveness-policy#чеклист-аудита)
