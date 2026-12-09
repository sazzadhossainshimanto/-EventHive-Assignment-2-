import type { NextFunction, Request, RequestHandler, Response } from "express";
import { jwtHelper } from "../utils/jwtHelper";

import type { JwtPayload } from "jsonwebtoken";

const verify = (...roles : string[])=>{

    return async ( req : Request , res : Response , next :NextFunction ) =>{
        const authHeader = req.headers.authorization;
    if(!authHeader){
        throw new Error("Access denied!");
    }
    try {
        const decoded = await jwtHelper.verifyToken(authHeader);
        req.user = decoded  as JwtPayload;


        if(!req.user || !roles.includes(req.user.role)){
            throw new Error("forbidden user");

           
        }
        
    } catch {
        throw new Error ("Invalid or expire token!")
    }
     next();
}
}

export const authMiddlewere = {
    verify,
}