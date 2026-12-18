// Retrait des ordres BEGIN et COMMIT d'un script SQL.

/**
 * Retire du script les lignes qui ne contiennent que BEGIN; ou COMMIT; (ou START TRANSACTION;).
 * Kysely exécute déjà chaque migration dans sa propre transaction, donc un BEGIN ou un COMMIT
 * du script provoquerait un avertissement puis une validation trop tôt.
 * @param sqlScript Le script SQL complet.
 * @returns Le même script sans les lignes de gestion de transaction.
 */
export function stripTransactionStatements(sqlScript: string): string {
  return sqlScript
    .split(/\r?\n/)
    .filter((line) => !/^\s*(BEGIN|COMMIT|START\s+TRANSACTION)\s*;\s*$/i.test(line))
    .join("\n");
}
