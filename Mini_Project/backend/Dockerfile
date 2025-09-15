FROM node:18-alpine

WORKDIR /app

# copy package.json first (cache)
COPY package.json package-lock.json* ./
RUN npm install --production

COPY . .

EXPOSE 4000

CMD ["node", "server.js"]
