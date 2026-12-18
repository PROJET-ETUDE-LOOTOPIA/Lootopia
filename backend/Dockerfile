# Image de développement du serveur (API). Elle est construite et lancée par docker-compose.yml.
# Les fichiers de src/ sont montés depuis la machine par docker compose : chaque modification
# de code redémarre le serveur sans reconstruire l'image.

FROM node:22-alpine

WORKDIR /app/backend

# Les dépendances sont installées avant la copie du code pour que Docker garde cette étape en cache
# tant que package.json et package-lock.json ne changent pas.
COPY package.json package-lock.json ./
RUN npm ci

COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev"]
