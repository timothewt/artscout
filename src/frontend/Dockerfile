FROM node:20-alpine AS deps

WORKDIR /app

COPY ./src/frontend/package*.json ./

RUN --mount=type=cache,target=/root/.npm \
    npm ci 

FROM node:20-alpine AS builder

WORKDIR /app

# Copy dependencies and source code
COPY --from=deps /app/node_modules ./node_modules
COPY ./src/frontend ./

# Accept build argument and set as environment variable for Vite
ARG VITE_API_BASE_URL
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}

RUN npm run build

FROM nginx:alpine AS final

# Copy built assets to nginx directory
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy custom nginx configuration for SPA routing
COPY --from=builder /app/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
