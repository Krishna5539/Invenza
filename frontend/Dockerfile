# syntax=docker/dockerfile:1

############################
# Stage 1 — build
############################
FROM node:20-alpine AS build

WORKDIR /app

# Install dependencies (cached layer).
COPY package*.json ./
RUN npm install

# Build the production bundle.
COPY . .
# VITE_API_URL is injected at build time (Vite inlines env vars).
ARG VITE_API_URL
ENV VITE_API_URL=${VITE_API_URL}
RUN npm run build

############################
# Stage 2 — serve with nginx
############################
FROM nginx:1.27-alpine AS runtime

# SPA-aware nginx config.
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
