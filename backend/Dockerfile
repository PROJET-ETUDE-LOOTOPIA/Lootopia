# Image de développement du serveur (API). Elle est construite et lancée par docker-compose.yml.
# Les fichiers de src/ sont montés depuis la machine par docker compose : chaque modification
# de code redémarre le serveur sans reconstruire l'image.

FROM node:22-alpine

WORKDIR /app/backend
RUN chown node:node /app/backend

# Le serveur tourne avec l'utilisateur "node", sans droits administrateur.
USER node

# Les dépendances sont installées avant la copie du code pour que Docker garde cette étape en cache
# tant que package.json et package-lock.json ne changent pas.
# --ignore-scripts empêche les paquets d'exécuter du code pendant l'installation.
COPY --chown=node:node package.json package-lock.json ./
RUN npm ci --ignore-scripts

# Seuls les fichiers nécessaires sont copiés (pas de copie récursive du dossier entier).
COPY --chown=node:node tsconfig.json tsconfig.build.json ./
COPY --chown=node:node src ./src

EXPOSE 3000

CMD ["npm", "run", "dev"]
