FROM node:22-alpine AS builder

WORKDIR /app
RUN apk add --no-cache openssl
RUN corepack enable && corepack prepare pnpm@10.17.1 --activate
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY prisma ./prisma/
RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm exec prisma generate
RUN pnpm run build

FROM node:22-alpine
WORKDIR /app
RUN apk add --no-cache dumb-init openssl libstdc++ && corepack enable && corepack prepare pnpm@10.17.1 --activate

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY prisma ./prisma/
RUN pnpm install --prod --frozen-lockfile
RUN pnpm exec prisma generate && pnpm store prune
RUN apk add --no-cache --virtual .bcrypt-build-deps python3 make g++ \
  && npm_config_build_from_source=true npm_config_nodedir=/usr/local npm rebuild bcrypt --build-from-source --foreground-scripts \
  && apk del .bcrypt-build-deps \
  && node -e "require('bcrypt')"

COPY --from=builder /app/dist ./dist

EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
  CMD node -e "const port=process.env.PORT||3000;require('http').get('http://127.0.0.1:'+port+'/api/health',r=>{if(r.statusCode!==200)process.exit(1)}).on('error',()=>process.exit(1))"

ENTRYPOINT ["dumb-init", "--"]
CMD ["sh", "-c", "pnpm run db:migrate && node dist/main"]
