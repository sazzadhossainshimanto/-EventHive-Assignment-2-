
import type { Request, Response, NextFunction } from "express";
import { jwtHelper } from "../utils/jwtHelper";
import { AppError } from "../errors/AppError";

import type { JwtPayload } from "jsonwebtoken";

const verify = (...roles: string[]) => {

    return async (req: Request, res: Response, next: NextFunction) => {

        const authHeader = req.headers.authorization?.startsWith("Bearer ")
            ? req.headers.authorization.split(" ")[1]
            : req.headers.authorization;

       
        if (!authHeader) {
            throw new AppError(401, "Access denied!");
        }

        
        try {
            const decoded = await jwtHelper.verifyToken(authHeader);
            req.user = decoded as JwtPayload;

        } catch {
            throw new AppError(401, "Invalid or expired token!");
        }

        
        if (!req.user || !roles.includes(req.user.role)) {
            throw new AppError(403, "Forbidden user");
        }

        next();
    };
};

export const authMiddlewere = {
    verify,
};
