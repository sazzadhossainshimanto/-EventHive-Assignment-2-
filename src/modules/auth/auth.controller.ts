import type { RequestHandler } from "express";
import { authService } from "./auth.service";

const regester :RequestHandler = async (req, res, next) => {

    try {

        const result = await authService.regesterUser(req.body);

         res.status(201).json({
            status: true,
            message: "User registered successfully",
            data: result.rows[0]
        })

    } catch (error : any) {
  if (error.message === "Email already registered") {
        return res.status(409).json({
            success: false,
            message: error.message
        });
    }
  if (error.message === "All fields are required") {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
        res.status(404).json({
            status: "error",
            message: "something is wrong",
        })
    }
}

const login : RequestHandler = async (req, res, next) => {

    try {
        
        const {email, password} = req.body;
        const { user, token } = await authService.loginUser(email, password);

        res.status(200).json({
            status: true,
            message: "Login successful",
            data: {
                token : token,
                user : user
            }
            
        });

    } catch (error : any) {
        if (error.message === "User not found or password is incorrect") {
        return res.status(401).json({
            success: false,
            message: error.message
        });
    };
       if (error.message === "All fields are required") {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
        res.status(404).json({
            status: "error",
            message: "something is wrong",
        })
        
    };
}

export const authController= {
    regester,
    login
}