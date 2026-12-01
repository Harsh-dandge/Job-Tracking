FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build:api

FROM node:24-bookworm-slim AS runtime
ENV NODE_ENV=production
ENV PORT=3001
ENV JOB_DATABASE_PATH=/data/jobs.sqlite
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY --from=build /app/server-dist ./server-dist
VOLUME ["/data"]
EXPOSE 3001
CMD ["npm", "run", "start:api"]
