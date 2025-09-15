# ---------- Build Stage ----------
FROM node:18-alpine AS build
WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# Copy source code and build
COPY . .
RUN npm run build   # ye "dist/" folder banata hai

# ---------- Runtime Stage ----------
FROM nginx:1.27-alpine AS runtime

# Copy nginx.conf from project root into container
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy built app from build stage to nginx html folder
COPY --from=build /app/dist /usr/share/nginx/html

# Expose port 80
EXPOSE 80

# Run nginx in foreground
CMD ["nginx", "-g", "daemon off;"]
