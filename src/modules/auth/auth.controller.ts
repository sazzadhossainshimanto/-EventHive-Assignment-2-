import type { RequestHandler } from "express";
import { authService } from "./auth.service";
import { AppError } from "../../errors/AppError";


const regester :RequestHandler = async (req, res, next) => {

    try {

        const result = await authService.regesterUser(req.body);

         res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: result.rows[0]
        })

    } catch (error : any) {
    if (error instanceof AppError) {
        return next(error);
    }

    return next(new AppError(500, "Something went wrong"));
}
}

const login : RequestHandler = async (req, res, next) => {

    try {
        
        const {email, password} = req.body || {};
        const { user, token } = await authService.loginUser(email, password);

        res.status(200).json({
            success: true,
            message: "Login successful",
            data: {
                token : token,
                user : user
            }
            
        })

    } catch (error : any)  {
    if (error instanceof AppError) {
        return next(error);
    }

    return next(new AppError(500, "Something went wrong"));
}
}

export const authController= {
    regester,
    login
}