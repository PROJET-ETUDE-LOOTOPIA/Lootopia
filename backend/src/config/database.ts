// Connexion du serveur à la base PostgreSQL, à travers Kysely.
// L'adresse, l'utilisateur, le mot de passe et le nom de la base viennent des variables
// d'environnement PGHOST, PGPORT, PGUSER, PGPASSWORD et PGDATABASE, lues par la bibliothèque pg
// (fournies par docker-compose.yml en développement).

import { Kysely, PostgresDialect } from "kysely";
import { Pool } from "pg";
import type { Database } from "../db/database.types";

/**
 * Crée l'objet Kysely connecté à la base PostgreSQL.
 * La connexion réelle n'est ouverte qu'à la première requête.
 * @returns L'objet Kysely à utiliser pour les requêtes. Il faut appeler destroy() pour le fermer.
 */
export function createDatabase(): Kysely<Database> {
  return new Kysely<Database>({
    dialect: new PostgresDialect({
      pool: new Pool(),
    }),
  });
}
