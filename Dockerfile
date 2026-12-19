FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN npm install --global "$(node -p 'require("./package.json").packageManager')" \
    && pnpm install --frozen-lockfile --prod=false
COPY tsconfig.json vite.config.ts ./
COPY assets/ ./assets/
COPY src/ ./src/
COPY scripts/ ./scripts/
# Keep the temporary prerender server and Node's fetch on the same loopback address.
RUN NODE_OPTIONS=--dns-result-order=ipv4first pnpm build && test -s build/client/index.html

FROM nginxinc/nginx-unprivileged:stable-alpine
COPY infrastructure/coolify/nginx.conf /etc/nginx/nginx.conf
COPY --from=build /app/build/client/ /srv/portfolio/
USER nginx
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/ || exit 1
ENTRYPOINT ["nginx", "-g", "daemon off;"]
