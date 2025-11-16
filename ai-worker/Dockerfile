FROM node:20
WORKDIR /app
COPY package*.json ./
RUN npm config set strict-ssl false
RUN npm install --legacy-peer-deps
COPY . .
CMD ["node", "worker.js"]
