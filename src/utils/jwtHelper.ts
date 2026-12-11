
// import jwt, { type JwtPayload } from "jsonwebtoken";
// import config from "../config/env";

// const generateToken = async (payload: JwtPayload) => {
//     return jwt.sign(payload, config.jwtSecret, {
//         expiresIn: config.jwtExpiresIn,
//     });
// };

// const verifyToken = async (token: string) => {
//     return jwt.verify(token, config.jwtSecret) as JwtPayload;
// };

// export const jwtHelper = {
//     generateToken,
//     verifyToken,
// };


import jwt, {
    type JwtPayload,
    type SignOptions
} from "jsonwebtoken";

import config from "../config/env";

const generateToken = async (payload: JwtPayload) => {

    const secret = config.jwtSecret;

    const options: SignOptions = {
        expiresIn: config.jwtExpiresIn
    };

    return jwt.sign(payload, secret, options);
};

const verifyToken = async (token: string) => {
    return jwt.verify(token, config.jwtSecret) as JwtPayload;
};

export const jwtHelper = {
    generateToken,
    verifyToken
};