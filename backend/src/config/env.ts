// Lecture des réglages du serveur donnés par l'environnement (variables d'environnement).
// En développement, docker compose les fournit (voir docker-compose.yml et .env.example).

/**
 * Donne l'adresse de connexion à la base PostgreSQL.
 * @returns L'adresse de connexion, au format postgres://utilisateur:motdepasse@hôte:port/base.
 * @throws Error si la variable d'environnement DATABASE_URL n'est pas définie.
 */
export function getDatabaseUrl(): string {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error(
      "La variable d'environnement DATABASE_URL est absente. Lancez le projet avec docker compose up ou copiez .env.example vers .env.",
    );
  }

  return databaseUrl;
}
