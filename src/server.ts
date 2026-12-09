import app from "./app";
import { pool } from "./config/db";
import config from "./config/env";
import { initDB } from "./config/initdb";

const startServer =  async () => {
    try {

        const time = await pool.query('SELECT NOW()');
        console.log(`databse is successfully connectd on : `, time.rows[0].now);

        await initDB();
        
    app.listen(config.port, () => {
    console.log(`Server is running on port ${config.port}`);
    });
    } catch (error) {
        console.error("Error starting server:", error);
    }
}

startServer();