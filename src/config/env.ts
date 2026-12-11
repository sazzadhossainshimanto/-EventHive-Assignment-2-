import dotenv from 'dotenv';
import path from 'path';
import type { SignOptions } from "jsonwebtoken";

dotenv.config({path : path.join(process.cwd(), '.env')});

const config ={
    port : process.env.PORT || 8000,
    nodeEnv : process.env.NODE_ENV,
    connectionStrings : process.env.DATABASE_URL,
    jwtSecret : process.env.JWT_SECRET as string,
   jwtExpiresIn: (process.env.JWT_EXPIRES_IN || "7d") as NonNullable<SignOptions["expiresIn"]>,
};

export default config;