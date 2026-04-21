FROM node:20.18-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

FROM deps AS build
ARG ENVIRONMENT=production
COPY . .
ENV NODE_OPTIONS=--max-old-space-size=4096
RUN if [ "$ENVIRONMENT" = "production" ]; then \
      npm run build:prod; \
    elif [ "$ENVIRONMENT" = "test" ]; then \
      npm run build:test; \
    else \
      npm run build; \
    fi

FROM node:20.18-alpine AS runtime-deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev --ignore-scripts

FROM node:20.18-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=4000
COPY --from=runtime-deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
EXPOSE 4000
CMD ["node", "dist/rec-seeker-web/server/server.mjs"]
