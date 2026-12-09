import pg from "pg";
import config from "./env";

const {Pool} = pg;

export const pool = new Pool({
    connectionString : config.connectionStrings,
});