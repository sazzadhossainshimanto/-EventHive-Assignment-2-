import { pool } from "../../config/db";
import { AppError } from "../../errors/AppError";
import type { Ievent } from "./event.interface";



const creatEventIntoDB = async (payLoad: Ievent, userId: number) => {

    const {
        title,
        description,
        category,
        date,
        location,
        total_seats,
        price
    } = payLoad;

    
    if (!title || !description || !category || !date || !location ||
        total_seats === undefined || total_seats === null ||
        price === undefined || price === null) {

        throw new AppError(400, "All fields are required");
    }

   
    if (!Number.isInteger(Number(total_seats)) || Number(total_seats) <= 0) {
        throw new AppError(400, "Total seats must be a positive integer");
    }

   
    if (!Number.isFinite(Number(price)) || Number(price) < 0) {
        throw new AppError(400, "Price cannot be negative");
    }

  
    if (isNaN(Date.parse(date))) {
        throw new AppError(400, "Invalid date");
    }

    const organizer_id = userId;

    const result = await pool.query(
        `INSERT INTO events
        (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
        VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
        RETURNING *`,
        [
            title,
            description,
            category,
            date,
            location,
            total_seats,
            price,
            organizer_id
        ]
    );

    return result;
};




const getallBooks = async (search: string) => {

    let sql = `SELECT * FROM events`;
    let params: any[] = [];

    if (search) {
        sql = `SELECT * FROM events
               WHERE title ILIKE $1 OR description ILIKE $2
               ORDER BY created_at DESC`;

        params = [`%${search}%`, `%${search}%`];
    } else {
        sql = `SELECT * FROM events
               ORDER BY created_at DESC`;
    }

    const result = await pool.query(sql, params);

    return result.rows;
};


const getsingleEvent = async (id : string )=>{
        const eventId = Number(id);
    if (!Number.isInteger(eventId) || eventId <= 0) {
    throw new AppError(400, "Invalid event ID");
}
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
               throw new AppError(404, "Event not found");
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




const updateEvent = async (id: string, payLoad: Partial<Ievent>, userId : number | undefined ) => {
    
    if (!payLoad || Object.keys(payLoad).length === 0) {
        throw new AppError(400, "Request body is required");
    }
    
    
    
    const {title, description, category, date,location,total_seats,price} = payLoad;


        const eventId = Number(id);

        if (!Number.isInteger(eventId) || eventId <= 0) {
            throw new AppError(400, "Invalid event ID");
        }
   


        if (total_seats !== undefined && total_seats <= 0) {
         throw new AppError(400, "Total seats must be greater than 0");
        }

        if (price !== undefined && price < 0) {
            throw new AppError(400, "Price cannot be negative");
        }

        if (date !== undefined && isNaN(Date.parse(date))) {
            throw new AppError(400, "Invalid date");
        }


    const eventResult = await pool.query(
        `SELECT id, total_seats, available_seats,organizer_id
         FROM events
         WHERE id = $1`,
        [id]
    );

    if (eventResult.rows.length === 0) {
         throw new AppError(404, "Event not found");
    }

    if (eventResult.rows[0].organizer_id !== userId) {
    throw new AppError(403, "You are not authorized to update this event");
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
        throw new AppError(
            400,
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


const deleteEvent = async (id: string, userID: number) => {

    const eventId = Number(id);

    // Validate Event ID
    if (!Number.isInteger(eventId) || eventId <= 0) {
        throw new AppError(400, "Invalid event ID");
    }

    // Check Event Existence
    const event = await pool.query(
        `SELECT * FROM events WHERE id = $1`,
        [eventId]
    );

    if (event.rows.length === 0) {
        throw new AppError(404, "Event not found");
    }

    // Check Event Ownership
    if (event.rows[0].organizer_id !== userID) {
        throw new AppError(
            403,
            "You are not authorized to delete this event"
        );
    }

    // Check Confirmed Bookings
    const booking = await pool.query(
        `SELECT id FROM bookings
         WHERE event_id = $1
         AND status = 'confirmed'`,
        [eventId]
    );

    if (booking.rows.length > 0) {
        throw new AppError(
            400,
            "Cannot delete event because confirmed bookings exist"
        );
    }

    // Delete Event
    await pool.query(
        `DELETE FROM events
         WHERE id = $1`,
        [eventId]
    );

    return null;
};


export const eventService = {
    creatEventIntoDB,
    getallBooks,
    getsingleEvent,
    updateEvent,
    deleteEvent

}