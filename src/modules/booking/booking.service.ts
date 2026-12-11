import type { JwtPayload } from "jsonwebtoken";
import { pool } from "../../config/db";
import { AppError } from "../../errors/AppError";

const booking = async (payLoad : JwtPayload, userId : number )=>{

     if (!payLoad || Object.keys(payLoad).length === 0) {
        throw new AppError(400, "Request body is required");
    }

    const {event_id , tickets_booked} = payLoad; 
    
    if (!Number.isInteger(event_id) || event_id <= 0) {
    throw new AppError(400, "Invalid event ID");
}

  if (!Number.isInteger(tickets_booked) || tickets_booked < 1) {
    throw new AppError(400, "Tickets must be at least 1");
  }


          const result = await pool.query(
        "SELECT * FROM events WHERE id = $1",
        [event_id]
    );

    const event = result.rows[0];

    if(result.rows.length === 0 ){
            throw new AppError(404,"event not found!");
    };
    if(userId === event.organizer_id){
        throw new AppError(403,"User Forbidden");
    }

    if (new Date(event.date) < new Date()) {
    throw new AppError(400,"Event date has already passed");
    };

    if (event.available_seats < tickets_booked) {
    throw new AppError(400,"Sold Out / Insufficient seats");
    };

    const total_price = event.price * tickets_booked;

    await pool.query(`
        UPDATE events
SET
    available_seats = available_seats - $1,
    updated_at = CURRENT_TIMESTAMP
WHERE id = $2;
        `,[tickets_booked, event_id]);


    const result2 = await pool.query(
    `INSERT INTO bookings (
      event_id,
      attendee_id,
      tickets_booked,
      total_price,
      status
    )
    VALUES ($1, $2, $3, $4, 'confirmed')
    RETURNING *`,
    [event_id, userId, tickets_booked, total_price]
  );

return result2.rows[0];
};


const getBookhistory = async (userId: number) => {
    const result = await pool.query(`
    SELECT
        b.id,
        b.tickets_booked,
        b.total_price,
        b.status,
        b.created_at,
        e.id AS event_id,
        e.title,
        e.date,
        e.location
    FROM bookings b
    JOIN events e ON b.event_id = e.id
    WHERE b.attendee_id = $1
    ORDER BY b.created_at DESC
`, [userId]);


    const bookings = result.rows.map((booking) => {
        return {
            id: booking.id,

            event: {
                id: booking.event_id,
                title: booking.title,
                date: booking.date,
                location: booking.location
            },

            tickets_booked: booking.tickets_booked,
            total_price: booking.total_price,
            status: booking.status,
            created_at: booking.created_at
        };
    });

    return bookings;
};

const calcelBooking = async (id : number, userid : number) =>{


    const bookingId = Number(id);

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
        throw new AppError(400, "Invalid booking ID");
    }

    const bookingid = await pool.query(`
        SELECT * FROM bookings WHERE id = $1
        `, [id]);
        // console.log(bookingid.rows);
        
        if (bookingid.rows.length === 0) {
        throw new AppError(404, "Booking not found");
        }
        const eventId = bookingid.rows[0].event_id;

        const event = await pool.query(`
        SELECT * FROM events WHERE id = $1
        `, [eventId]);

        if(id !== bookingid.rows[0].id){
            throw new AppError(404, "Event not found!");
        };

        if(userid !== bookingid.rows[0].attendee_id){
             throw new AppError(403 , "User Forbidden");
        };

        if(bookingid.rows[0].status === "cancelled"){
            throw new AppError(409, "Booking already cancelled");
        };

        if (new Date(event.rows[0].date) < new Date()) {
        throw new AppError(400,"Cannot cancel booking after event has started");
        };

       const result =  await pool.query(`UPDATE bookings
        SET
            status = 'cancelled',
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
        RETURNING *;`,
        [bookingid.rows[0].id]);

        await pool.query(`UPDATE events
        SET
            available_seats = available_seats + $1,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $2;`,
        [bookingid.rows[0].tickets_booked, bookingid.rows[0].event_id]
    );

    return result.rows[0]

       
                
}
export const bookingService = {
    booking,
    getBookhistory,
    calcelBooking
}