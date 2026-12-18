// Connexion du serveur à la base PostgreSQL, à travers Kysely.

import { Kysely, PostgresDialect } from "kysely";
import { Pool } from "pg";
import type { Database } from "../db/database.types";
import { getDatabaseUrl } from "./env";

/**
 * Crée l'objet Kysely connecté à la base PostgreSQL.
 * La connexion réelle n'est ouverte qu'à la première requête.
 * @param connectionString Adresse de connexion à la base. Par défaut, celle de DATABASE_URL.
 * @returns L'objet Kysely à utiliser pour les requêtes. Il faut appeler destroy() pour le fermer.
 */
export function createDatabase(connectionString: string = getDatabaseUrl()): Kysely<Database> {
  return new Kysely<Database>({
    dialect: new PostgresDialect({
      pool: new Pool({ connectionString }),
    }),
  });
}
