// Tests automatiques : vérifie le retrait des ordres BEGIN et COMMIT d'un script SQL.

import { stripTransactionStatements } from "./strip-transaction-statements";

test("retire BEGIN et COMMIT et garde le reste du script", () => {
  const script = "BEGIN;\n\nCREATE TABLE a (id int);\n\nCOMMIT;\n";

  expect(stripTransactionStatements(script)).toBe("\nCREATE TABLE a (id int);\n\n");
});

test("accepte les fins de ligne Windows et les minuscules", () => {
  const script = "begin;\r\nCREATE TABLE a (id int);\r\ncommit;";

  expect(stripTransactionStatements(script)).toBe("CREATE TABLE a (id int);");
});

test("ne touche pas aux lignes qui contiennent le mot BEGIN dans une autre instruction", () => {
  const script = "-- BEGIN de la section\nSELECT 'COMMIT;';";

  expect(stripTransactionStatements(script)).toBe(script);
});
