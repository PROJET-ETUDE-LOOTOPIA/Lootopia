// Accès au fichier deploiement/sql/schema.sql, base de la première migration.

import { promises as fs } from "fs";
import * as path from "path";
import { stripTransactionStatements } from "./strip-transaction-statements";

/**
 * Donne le chemin du fichier schema.sql.
 * Par défaut, il se trouve dans deploiement/sql/ à la racine du dépôt (3 dossiers au-dessus de
 * src/db, ou de dist/db une fois le serveur construit). La variable d'environnement SCHEMA_SQL_PATH permet de le déplacer.
 * @returns Le chemin absolu du fichier schema.sql.
 */
export function getSchemaPath(): string {
  return (
    process.env.SCHEMA_SQL_PATH ?? path.resolve(__dirname, "../../../deploiement/sql/schema.sql")
  );
}

/**
 * Lit le fichier schema.sql et le prépare pour être exécuté dans une migration.
 * @param schemaPath Chemin du fichier à lire. Par défaut, celui donné par getSchemaPath().
 * @returns Le script SQL sans ses lignes BEGIN et COMMIT.
 * @throws Error si le fichier est introuvable ou illisible.
 */
export async function readSchemaSql(schemaPath: string = getSchemaPath()): Promise<string> {
  const content = await fs.readFile(schemaPath, "utf-8");

  return stripTransactionStatements(content);
}
