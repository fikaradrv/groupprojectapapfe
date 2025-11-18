# Stage 1: Build
FROM node:20 AS build

WORKDIR /app

# Copy package files
COPY package*.json ./

# Prepare runtime args for build
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Persist env vars for Vite production build
RUN echo "VITE_API_URL=$VITE_API_URL" > .env.production

# Build the application
RUN npm run build

# Stage 2: Serve with nginx
FROM nginx:alpine AS production

# Clean default nginx content
RUN rm -rf /usr/share/nginx/html/*

# Copy built files from build stage
COPY --from=build /app/dist /usr/share/nginx/html

# Copy nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port
EXPOSE 81

# Healthcheck and start nginx
HEALTHCHECK CMD wget -qO- http://localhost:81 || exit 1
CMD ["nginx", "-g", "daemon off;"]