# Image de développement du site (React avec Vite). Elle est construite et lancée par docker-compose.yml.
# Les fichiers de src/ sont montés depuis la machine par docker compose : chaque modification
# de code recharge le site sans reconstruire l'image.

FROM node:22-alpine

WORKDIR /app/frontend

# Les dépendances sont installées avant la copie du code pour que Docker garde cette étape en cache
# tant que package.json et package-lock.json ne changent pas.
COPY package.json package-lock.json ./
RUN npm ci

COPY . .

EXPOSE 5173

# --host 0.0.0.0 rend le site joignable depuis la machine, et non seulement depuis le conteneur.
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
