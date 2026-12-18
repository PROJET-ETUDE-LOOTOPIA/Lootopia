// Commande "npm run migrate" : met la base à jour avec les migrations de src/db/migrations/.

import * as path from "path";
import { createDatabase } from "../config/database";
import { runMigrations } from "./run-migrations";

/**
 * Lance les migrations puis ferme la connexion à la base.
 * @returns Une promesse résolue quand les migrations sont terminées.
 * @throws Error si une migration échoue (le processus s'arrête alors avec le code 1).
 */
async function main(): Promise<void> {
  const db = createDatabase();

  try {
    const applied = await runMigrations(db, path.join(__dirname, "migrations"));
    console.log(
      applied.length > 0
        ? `Migrations appliquées : ${applied.join(", ")}`
        : "Base déjà à jour, aucune migration à appliquer.",
    );
  } finally {
    await db.destroy();
  }
}

main().catch((error: unknown) => {
  console.error("Échec des migrations :", error);
  process.exit(1);
});
