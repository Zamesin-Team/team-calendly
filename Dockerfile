# syntax=docker/dockerfile:1.7
## Multi-stage Next.js build → standalone output для k3s через service-template chart.
## Своя версия (не шаблонная): у сервиса нет Prisma, базы и приватных @zamesin-team пакетов.
##
## Build args (передаёт CI): GIT_SHA, GIT_REF, BUILD_DATE, SERVICE_NAME, PROJECT, COMPONENT — для OCI labels.
## Секреты и настройки (Google, EmailJS, Zoom, ADMIN_PASSWORD) в образ НЕ попадают:
## они приходят в под из Vault при запуске (ESO → Secret → envFrom), код читает их в рантайме.

FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:22-alpine AS runner

WORKDIR /app

# Пакеты Alpine из базового образа тоже сканирует Trivy — подтягиваем свежие.
RUN apk upgrade --no-cache
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs

COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

## Вырезать npm из runner-образа: в проде он не нужен (CMD=node server.js),
## а его встроенный node-tar тянет CVE, на которых падает Trivy-скан.
RUN rm -rf /usr/local/lib/node_modules/npm \
    /usr/local/bin/npm /usr/local/bin/npx \
    /opt/yarn* /usr/local/bin/yarn /usr/local/bin/yarnpkg

USER nextjs
EXPOSE 3000

CMD ["node", "server.js"]

# --- Метаданные в конце стадии: GIT_SHA/BUILD_DATE меняются каждым коммитом.
ARG GIT_SHA
ARG GIT_REF
ARG BUILD_DATE
ARG SERVICE_NAME
ARG PROJECT
ARG COMPONENT

LABEL org.opencontainers.image.title="${SERVICE_NAME}" \
      org.opencontainers.image.version="${GIT_SHA}" \
      org.opencontainers.image.revision="${GIT_SHA}" \
      org.opencontainers.image.ref.name="${GIT_REF}" \
      org.opencontainers.image.created="${BUILD_DATE}" \
      org.opencontainers.image.source="https://github.com/Zamesin-Team/${SERVICE_NAME}" \
      org.opencontainers.image.vendor="zmsn.org" \
      zmsn.org/project="${PROJECT}" \
      zmsn.org/component="${COMPONENT}"

ENV SERVICE_NAME=${SERVICE_NAME} \
    APP_VERSION=${GIT_SHA} \
    NODE_ENV=production \
    PORT=3000 \
    HOSTNAME="0.0.0.0"
