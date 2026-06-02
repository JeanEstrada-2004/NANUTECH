import { readFileSync } from "node:fs";

export const seedSQL = readFileSync(new URL("./seed.sql", import.meta.url), "utf8");
