import { pool } from "../../config/db";
import type { Ievent } from "./event.interface";
import { Result } from 'pg';

const creatEventIntoDB = async (payLoad : Ievent , userId : number )=>{
        const {title,description,category,date,location,total_seats,price} = payLoad;
        const organizer_id = userId;
        const result = await pool.query(`
        INSERT INTO events (title,description,category,date,location,total_seats,available_seats,price,organizer_id)
        VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8 )RETURNING *;`,[title,
        description,
        category,
        date,
        location,
        total_seats,
        price,
        organizer_id]);


    return result;
};
const getallBooks = async (search  : string)=>{
     let sql = `SELECT * FROM events`;
      let params : any[] = [];
    if(search){
        sql = `SELECT * FROM events WHERE title ILIKE $1 or description ILIKE $2`;
        params = [`%${search}%`, `%${search}%`];
    }

    const result = await pool.query(sql, params);
    return result.rows;
};

const getsingleEvent = async (id : string )=>{
        const result = await pool.query(
        `SELECT
            e.*,
            u.name AS organizer_name,
            u.email AS organizer_email
        FROM events e
        JOIN users u
            ON e.organizer_id = u.id
        WHERE e.id = $1`,
        [id]
    );

            if(result.rows.length === 0 ){
                throw new Error("event not found")
            }

const event = result.rows[0];

const {
    organizer_name,
    organizer_email,
    ...eventData
} = event;

const result2 = {
    ...eventData,
    organizer: {
        id: event.organizer_id,
        name: organizer_name,
        email: organizer_email
    }
};



return result2;


};




const updateEvent = async (id: string, payLoad: Partial<Ievent>) => {
    const {
        title,
        description,
        category,
        date,
        location,
        total_seats,
        price
    } = payLoad;

   
    const eventResult = await pool.query(
        `SELECT id, total_seats, available_seats
         FROM events
         WHERE id = $1`,
        [id]
    );

    if (eventResult.rows.length === 0) {
        throw new Error("Event not found");
    }

  
    let availableSeats = eventResult.rows[0].available_seats;

    if (total_seats !== undefined) {

        
        const soldResult = await pool.query(
            `SELECT COALESCE(SUM(tickets_booked), 0) AS total_sold
             FROM bookings
             WHERE event_id = $1
             AND status = 'confirmed'`,
            [id]
        );

        const totalSold = Number(soldResult.rows[0].total_sold);

        
        availableSeats = total_seats - totalSold;

        
        if (availableSeats < 0) {
            throw new Error(
                `Cannot reduce total seats below ${totalSold} because tickets are already sold`
            );
        }
    }

 
    const result = await pool.query(
        `UPDATE events
         SET
             title = COALESCE($1, title),
             description = COALESCE($2, description),
             category = COALESCE($3, category),
             date = COALESCE($4, date),
             location = COALESCE($5, location),
             total_seats = COALESCE($6, total_seats),
             available_seats = $7,
             price = COALESCE($8, price),
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $9
         RETURNING *`,
        [
            title ?? null,
            description ?? null,
            category ?? null,
            date ?? null,
            location ?? null,
            total_seats ?? null,
            availableSeats,
            price ?? null,
            id
        ]
    );

    return result;
};

const deleteEvent =  async (id : string )=>{
   

     const result = await pool.query(
        `DELETE FROM events
        WHERE id = $1
        RETURNING *`,
        [id]
        );

        if(result.rows.length === 0){
             throw new Error("event not fount ")
        }
     
}

export const eventService = {
    creatEventIntoDB,
    getallBooks,
    getsingleEvent,
    updateEvent,
    deleteEvent

}