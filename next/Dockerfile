FROM node:20-slim

# Prisma için gerekli OpenSSL kütüphanesini kur
RUN apt-get update -y && apt-get install -y openssl

WORKDIR /app

COPY package*.json ./

# Bağımlılık çakışmalarını atlayarak temiz kurulum yap
RUN npm install --legacy-peer-deps

COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev"]