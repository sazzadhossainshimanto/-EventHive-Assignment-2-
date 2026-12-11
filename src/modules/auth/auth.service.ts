import { pool } from "../../config/db";
import { AppError } from "../../errors/AppError";
import { jwtHelper } from "../../utils/jwtHelper";
import { passwordHelper } from "../../utils/passwordHelper";
import type { Iuser } from "./auth.interface";

const regesterUser = async (payLoad : Iuser) => {

    const {name, email, password, role} = payLoad;

     if (!name || !email || !password ) {
            throw new AppError(400, "All fields are required");
        };

    const hashedPassword = await passwordHelper.passwordHash(password);
    const userRole = role ?? "attendee";

    if (!["attendee", "organizer"].includes(userRole)) {
        throw new AppError(400, "Invalid role");
    }
    const user = await pool.query(`SELECT * FROM users WHERE email = $1`, [email]);


    

       
       if (user.rows.length > 0) {
        throw new AppError(409, "Email already registered");
    }

    const result = await pool.query(`
        INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, COALESCE($4, 'attendee')) RETURNING *
        `, [name, email, hashedPassword, role]);

        delete result.rows[0].password;
        return result;
};



const loginUser = async (email: string, password: string) => {

        if(!email || !password){
         throw new AppError(400, "Email and password are required");
    }

        const isUserExist =  await pool.query(`SELECT * FROM users WHERE email = $1`, [email]);

        const user  = isUserExist.rows[0];
    
        if (!user || !(await passwordHelper.passwordCompare(password, user.password))) {
        throw new AppError(401, "User not found or password is incorrect");
    }

        const token = await jwtHelper.generateToken({id: user.id, role: user.role, email : user.email});
        delete user.password ;
        return { user, token };
}
export const authService = {
    regesterUser,
    loginUser
}