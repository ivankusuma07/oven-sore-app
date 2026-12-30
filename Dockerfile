FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
# Nilai asli diisi saat container berjalan, bukan di dalam image.
RUN STANDALONE=1 PAYLOAD_SECRET=hanya-untuk-build DATABASE_URL=postgres://build NEXT_TELEMETRY_DISABLED=1 npm run build

FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0 NEXT_TELEMETRY_DISABLED=1
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/src/seed/foto ./src/seed/foto
COPY --from=build /app/src/assets ./src/assets
RUN mkdir media && chown node:node media
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s CMD node -e "fetch('http://127.0.0.1:3000/robots.txt').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
CMD ["node", "server.js"]
