// Exécution des migrations de la base : applique celles qui n'ont pas encore été jouées.

import { promises as fs } from "fs";
import { FileMigrationProvider, Kysely, Migrator } from "kysely";
import * as path from "path";

/**
 * Applique toutes les migrations en attente, dans l'ordre alphabétique de leur nom de fichier.
 * Kysely garde la liste des migrations déjà jouées dans la table kysely_migration, donc relancer
 * cette fonction ne rejoue rien.
 * @param db Connexion Kysely vers la base à migrer (quel que soit le type de ses tables).
 * @param migrationFolder Chemin absolu du dossier qui contient les fichiers de migration.
 * @returns Les noms des migrations appliquées pendant cet appel (vide si la base était à jour).
 * @throws Error si une migration échoue. Sa transaction est alors annulée.
 */
export async function runMigrations<Tables>(
  db: Kysely<Tables>,
  migrationFolder: string,
): Promise<string[]> {
  const migrator = new Migrator({
    db,
    provider: new FileMigrationProvider({ fs, path, migrationFolder }),
  });

  const { error, results } = await migrator.migrateToLatest();

  if (error) {
    throw error;
  }

  return (results ?? []).map((result) => result.migrationName);
}
