import jwt, {type JwtPayload } from "jsonwebtoken";
import config from '../config/env';

const generateToken = async (payload : JwtPayload) => {
     return jwt.sign(payload, config.jwtSecret , {
         expiresIn: "7d", 
        });
}
const verifyToken = async (token : string) => {

    return jwt.verify(token, config.jwtSecret as string) as JwtPayload;
}
export const jwtHelper = {
    generateToken,
    verifyToken
}