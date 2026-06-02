import { readFileSync } from "node:fs";

export const schemaSQL = readFileSync(new URL("./schema.sql", import.meta.url), "utf8");
