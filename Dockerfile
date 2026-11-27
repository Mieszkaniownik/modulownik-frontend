# Multi-stage build for the Modułownik SPA, served by nginx.
# `VITE_API_URL` defaults to `/api` so the browser calls the same origin,
# which nginx proxies to the backend (see nginx/default.conf).

FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
ARG VITE_API_URL=/api
ENV VITE_API_URL=${VITE_API_URL}
RUN npm run build

FROM nginx:1.27-alpine AS runtime
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
