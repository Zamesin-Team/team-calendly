// Next.js подставляет `process.env.NEXT_PUBLIC_*` прямо в код на этапе `next build` —
// и в браузерный, и в серверный. На k3s образ собирается без этих значений (они лежат
// в Vault и приходят в под только при запуске), поэтому читаем их по имени из переменной:
// такой доступ сборка не подменяет (см. node_modules/next/dist/docs/01-app/02-guides/
// environment-variables.md, «dynamic lookups will not be inlined»).
// Вызывать только на сервере.
export function runtimeEnv(name: string): string {
  const env = process.env;
  return env[name] ?? "";
}
