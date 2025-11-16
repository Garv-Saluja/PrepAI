FROM node:20

WORKDIR /app

COPY package*.json ./
RUN npm config set strict-ssl false
RUN npm install --legacy-peer-deps

COPY . .

EXPOSE 3002
CMD ["node", "server.js"]
