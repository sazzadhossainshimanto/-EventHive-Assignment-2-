import type { JwtPayload } from "jsonwebtoken";
import { pool } from "../../config/db";

const booking = async (payLoad : JwtPayload, userId : number )=>{
    const {event_id , tickets_booked} = payLoad; 
    
          const result = await pool.query(
        "SELECT * FROM events WHERE id = $1",
        [event_id]
    );

    const event = result.rows[0];

    if(result.rows.length === 0 ){
            throw new Error("event nor found!");
    };
    if(userId === event.organizer_id){
        throw new Error("User Forbidden");
    }

    if (new Date(event.date) < new Date()) {
    throw new Error("Event date has already passed");
    };

    if (event.available_seats < tickets_booked) {
    throw new Error("Sold Out / Insufficient seats");
    };

    const total_price = event.price * tickets_booked;

    await pool.query(`
        UPDATE events
        SET available_seats = available_seats - $1
        WHERE id = $2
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
    bookings.id,
    bookings.attendee_id,
    bookings.tickets_booked,
    bookings.status,
    events.id AS event_id,
    events.title,
    events.location,
    events.date,
    events.price
    FROM bookings
    JOIN events
    ON bookings.event_id = events.id
    WHERE bookings.attendee_id = $1;
    `, [userId]);


    const bookings = result.rows.map((booking) => {
    return {
        id: booking.id,
        attendee_id: booking.attendee_id,
        event_id: booking.event_id,
        tickets_booked: booking.tickets_booked,
        status: booking.status,

        event: {
            id: booking.event_id,
            title: booking.title,
            location: booking.location,
            date: booking.date,
            price: booking.price
        }
    };
});

    return bookings;
};

const calcelBooking = async (id : number, userid : number) =>{


    const bookingid = await pool.query(`
        SELECT * FROM bookings WHERE id = $1
        `, [id]);
        // console.log(bookingid.rows);
        
        const event = await pool.query(`
        SELECT * FROM events WHERE id = $1
        `, [bookingid.rows[0].event_id]);

        if(id !== bookingid.rows[0].id){
            throw new Error("Event not found!");
        };

        if(userid !== bookingid.rows[0].attendee_id){
             throw new Error("User Forbidden");
        };

        if(bookingid.rows[0].status === "cancelled"){
            throw new Error("409 Conflict");
        };

        if (new Date(event.rows[0].date) < new Date()) {
        throw new Error("Cannot cancel booking after event has started");
        };

       const result =  await pool.query(`UPDATE bookings
         SET status = 'cancelled'
         WHERE id = $1 
          RETURNING *`,
        [bookingid.rows[0].id]);

        await pool.query(`UPDATE events
         SET available_seats = available_seats + $1
         WHERE id = $2`,
        [bookingid.rows[0].tickets_booked, bookingid.rows[0].event_id]
    );

    return result.rows[0]

       
                
}
export const bookingService = {
    booking,
    getBookhistory,
    calcelBooking
}