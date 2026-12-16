# team-calendly — запись на встречи

Сервис записи респондентов и кандидатов на встречи. Как пользоваться — в [INSTRUCTIONS.md](INSTRUCTIONS.md).

- Next.js 16, своей базы нет: данные в Google Таблице (листы `Events`, `Slots`, `Blocks`).
- События ставятся в Google Calendar через сервис-аккаунт, письма уходят через EmailJS из браузера.

## Локально

```bash
cp .env.example .env.local   # заполнить значения
npm ci
npm run dev
```

## Деплой (k3s, как остальные сервисы Zamesin-Team)

Harbor → Trivy → `service-template` → k3s-01, workflow `.github/workflows/deploy.yml`.

| Ветка | Куда | Адрес |
|---|---|---|
| `develop` | staging | `team-calendly.stg.zmsn.org` |
| `main` | production | host из `deploy/values.prod.yaml` |

- Секреты и настройки — в Vault: `secret/zmsn/team-calendly/staging` и `secret/zmsn/team-calendly/prod`. Список ключей — [.env.example](.env.example). В образ они не попадают, приходят в под при запуске; после правки в Vault под нужно перезапустить.
- `NEXT_PUBLIC_*` читаются на сервере при запуске и отдаются браузеру через `/api/public-config` — поэтому один образ работает и на стейдже, и на проде.
- Служебное: `/api/health` (проверки k3s), `/api/metrics` (Prometheus).
- Скрипты из `scripts/` запускаются вручную с машины разработчика (`npx tsx scripts/<имя>.ts` с `.env.local`), в образ не входят.
