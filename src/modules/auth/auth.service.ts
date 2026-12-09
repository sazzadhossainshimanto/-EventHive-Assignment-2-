import { pool } from "../../config/db";
import { jwtHelper } from "../../utils/jwtHelper";
import { passwordHelper } from "../../utils/passwordHelper";
import type { Iuser } from "./auth.interface";

const regesterUser = async (payLoad : Iuser) => {

    const {name, email, password, role} = payLoad;
    const hashedPassword = await passwordHelper.passwordHash(password);
    const user = await pool.query(`SELECT * FROM users WHERE email = $1`, [email]);


    

        if (!name || !email || !password || !role) {
            throw new Error("All fields are required");
        };

       if (user.rows.length > 0) {
        throw new Error("Email already registered");
    }

    const result = await pool.query(`
        INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, COALESCE($4, 'attendee')) RETURNING *
        `, [name, email, hashedPassword, role]);

        delete result.rows[0].password;
        return result;
};



const loginUser = async (email: string, password: string) => {
        const isUserExist =  await pool.query(`SELECT * FROM users WHERE email = $1`, [email]);

        const user  = isUserExist.rows[0];
    if(!email || !password){
        throw new Error("All fields are required")
    }
        if (!user || !(await passwordHelper.passwordCompare(password, user.password))) {
        throw new Error("User not found or password is incorrect");
    }

        const token = await jwtHelper.generateToken({id: user.id, role: user.role, email : user.email});
        delete user.password ;
        return { user, token };
}
export const authService = {
    regesterUser,
    loginUser
}