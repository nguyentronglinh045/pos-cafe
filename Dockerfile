# Self-contained demo image: the frontend in mock mode, with no database or
# backend. Supabase builds go through the protected Vercel pipeline instead.
FROM node:24.16.0-bookworm-slim@sha256:2c87ef9bd3c6a3bd4b472b4bec2ce9d16354b0c574f736c476489d09f560a203 AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-fund --no-audit
COPY . .
ARG SOURCE_SHA=local
ENV VITE_DATA_MODE=mock VITE_SUPABASE_URL= VITE_SUPABASE_ANON_KEY= VITE_BUILD_SHA=$SOURCE_SHA
# POS light CI already type-checks with tsc -b, including files left out of this
# build context; only the bundle is needed here.
RUN npx --no-install vite build

# Runs as the image's unprivileged user and listens on 8080.
FROM nginxinc/nginx-unprivileged:1.30-alpine@sha256:f5116ed4606f3eb015dd4a8e28cb9b351476dc0ad4bc6e9f93b19cec130cdf03
COPY container/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
