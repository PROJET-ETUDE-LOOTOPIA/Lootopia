// Première migration : crée toutes les tables à partir de deploiement/sql/schema.sql.
// Le fichier schema.sql reste la référence lisible du modèle de données, il est exécuté tel quel.

import { Kysely, sql } from "kysely";
import { readSchemaSql } from "../schema-file";

/**
 * Crée les types, les tables et les index décrits dans schema.sql.
 * @param db Connexion Kysely fournie par le gestionnaire de migrations.
 * @returns Une promesse résolue quand le schéma est créé.
 */
export async function up(db: Kysely<unknown>): Promise<void> {
  const schemaSql = await readSchemaSql();

  await sql.raw(schemaSql).execute(db);
}

/**
 * Supprime tout ce que up() a créé : les tables puis les types.
 * @param db Connexion Kysely fournie par le gestionnaire de migrations.
 * @returns Une promesse résolue quand le schéma est supprimé.
 */
export async function down(db: Kysely<unknown>): Promise<void> {
  await sql
    .raw(
      `DROP TABLE IF EXISTS sessions, reports, badges, attempts, participations, steps, hunts, auth_tokens, users CASCADE;
       DROP TYPE IF EXISTS token_purpose, participation_status, hunt_end_reason, hunt_visibility, hunt_status, account_status, account_type;`,
    )
    .execute(db);
}
