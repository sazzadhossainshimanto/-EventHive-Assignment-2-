
      import { createRequire } from 'module';
      const require = createRequire(import.meta.url);
    

// src/app.ts
import express from "express";
import cors from "cors";

// src/modules/auth/auth.router.ts
import { Router } from "express";

// src/config/db.ts
import pg from "pg";

// src/config/env.ts
import dotenv from "dotenv";
import path from "path";
dotenv.config({ path: path.join(process.cwd(), ".env") });
var config = {
  port: process.env.PORT || 8e3,
  nodeEnv: process.env.NODE_ENV,
  connectionStrings: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d"
};
var env_default = config;

// src/config/db.ts
var { Pool } = pg;
var pool = new Pool({
  connectionString: env_default.connectionStrings
});

// src/errors/AppError.ts
var AppError = class extends Error {
  statusCode;
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
};

// src/utils/jwtHelper.ts
import jwt from "jsonwebtoken";
var generateToken = async (payload) => {
  const secret = env_default.jwtSecret;
  const options = {
    expiresIn: env_default.jwtExpiresIn
  };
  return jwt.sign(payload, secret, options);
};
var verifyToken = async (token) => {
  return jwt.verify(token, env_default.jwtSecret);
};
var jwtHelper = {
  generateToken,
  verifyToken
};

// src/utils/passwordHelper.ts
import bcrypt from "bcrypt";
var passwordHash = async (plainPassword) => {
  return await bcrypt.hash(plainPassword, 10);
};
var passwordCompare = async (plainPassword, hashedPassword) => {
  return await bcrypt.compare(plainPassword, hashedPassword);
};
var passwordHelper = {
  passwordHash,
  passwordCompare
};

// src/modules/auth/auth.service.ts
var regesterUser = async (payLoad) => {
  const { name, email, password, role } = payLoad;
  if (!name || !email || !password) {
    throw new AppError(400, "All fields are required");
  }
  ;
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
var loginUser = async (email, password) => {
  if (!email || !password) {
    throw new AppError(400, "Email and password are required");
  }
  const isUserExist = await pool.query(`SELECT * FROM users WHERE email = $1`, [email]);
  const user = isUserExist.rows[0];
  if (!user || !await passwordHelper.passwordCompare(password, user.password)) {
    throw new AppError(401, "User not found or password is incorrect");
  }
  const token = await jwtHelper.generateToken({ id: user.id, role: user.role, email: user.email });
  delete user.password;
  return { user, token };
};
var authService = {
  regesterUser,
  loginUser
};

// src/modules/auth/auth.controller.ts
var regester = async (req, res, next) => {
  try {
    const result = await authService.regesterUser(req.body);
    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: result.rows[0]
    });
  } catch (error) {
    if (error instanceof AppError) {
      return next(error);
    }
    return next(new AppError(500, "Something went wrong"));
  }
};
var login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    const { user, token } = await authService.loginUser(email, password);
    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        token,
        user
      }
    });
  } catch (error) {
    if (error instanceof AppError) {
      return next(error);
    }
    return next(new AppError(500, "Something went wrong"));
  }
};
var authController = {
  regester,
  login
};

// src/modules/auth/auth.router.ts
var authRouter = Router();
authRouter.post("/signup", authController.regester);
authRouter.post("/login", authController.login);
var auth_router_default = authRouter;

// src/modules/event/event.route.ts
import { Router as Router2 } from "express";

// src/modules/event/event.service.ts
var creatEventIntoDB = async (payLoad, userId) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price
  } = payLoad;
  if (!title || !description || !category || !date || !location || total_seats === void 0 || total_seats === null || price === void 0 || price === null) {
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
var getallBooks = async (search) => {
  let sql = `SELECT * FROM events`;
  let params = [];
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
var getsingleEvent = async (id) => {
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
  if (result.rows.length === 0) {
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
var updateEvent = async (id, payLoad, userId) => {
  if (!payLoad || Object.keys(payLoad).length === 0) {
    throw new AppError(400, "Request body is required");
  }
  const { title, description, category, date, location, total_seats, price } = payLoad;
  const eventId = Number(id);
  if (!Number.isInteger(eventId) || eventId <= 0) {
    throw new AppError(400, "Invalid event ID");
  }
  if (total_seats !== void 0 && total_seats <= 0) {
    throw new AppError(400, "Total seats must be greater than 0");
  }
  if (price !== void 0 && price < 0) {
    throw new AppError(400, "Price cannot be negative");
  }
  if (date !== void 0 && isNaN(Date.parse(date))) {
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
  if (total_seats !== void 0) {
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
var deleteEvent = async (id, userID) => {
  const eventId = Number(id);
  if (!Number.isInteger(eventId) || eventId <= 0) {
    throw new AppError(400, "Invalid event ID");
  }
  const event = await pool.query(
    `SELECT * FROM events WHERE id = $1`,
    [eventId]
  );
  if (event.rows.length === 0) {
    throw new AppError(404, "Event not found");
  }
  if (event.rows[0].organizer_id !== userID) {
    throw new AppError(
      403,
      "You are not authorized to delete this event"
    );
  }
  const booking3 = await pool.query(
    `SELECT id FROM bookings
         WHERE event_id = $1
         AND status = 'confirmed'`,
    [eventId]
  );
  if (booking3.rows.length > 0) {
    throw new AppError(
      400,
      "Cannot delete event because confirmed bookings exist"
    );
  }
  await pool.query(
    `DELETE FROM events
         WHERE id = $1`,
    [eventId]
  );
  return null;
};
var eventService = {
  creatEventIntoDB,
  getallBooks,
  getsingleEvent,
  updateEvent,
  deleteEvent
};

// src/modules/event/event.controller.ts
var createEvent = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    const result = await eventService.creatEventIntoDB(req.body, userId);
    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: result.rows[0]
    });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError(500, "Something went wrong");
  }
};
var getAllEvents = async (req, res, next) => {
  try {
    const result = await eventService.getallBooks(req.query.search);
    res.status(200).json({
      "success": true,
      "message": "Events retrieved successfully",
      data: result
    });
  } catch (error) {
    if (error.message === "event not found") {
      return next(new AppError(400, error.message));
    }
    return next(new AppError(500, error instanceof Error ? error.message : "An error occurred"));
  }
};
var getSingleEvent = async (req, res, next) => {
  try {
    const id = req.params.id;
    const result = await eventService.getsingleEvent(id);
    res.status(200).json({
      "success": true,
      "message": "Event retrieved successfully",
      data: result
    });
  } catch (error) {
    if (error instanceof AppError) {
      return next(error);
    }
    return next(new AppError(500, "Something went wrong"));
  }
};
var updateEvent2 = async (req, res, next) => {
  try {
    const id = req.params.id;
    const result = await eventService.updateEvent(id, req.body, req.user?.id);
    res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: result.rows[0]
    });
  } catch (error) {
    if (error instanceof AppError) {
      return next(error);
    }
    return next(new AppError(500, "Something went wrong"));
  }
};
var deleteEvent2 = async (req, res, next) => {
  try {
    if (!req.user?.id) {
      throw new AppError(401, "Unauthorized");
    }
    await eventService.deleteEvent(
      req.params.id,
      req.user.id
    );
    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: null
    });
  } catch (error) {
    next(error);
  }
};
var eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent: updateEvent2,
  deleteEvent: deleteEvent2
};

// src/middleware/auth.middleware.ts
var verify = (...roles) => {
  return async (req, res, next) => {
    const authHeader = req.headers.authorization?.startsWith("Bearer ") ? req.headers.authorization.split(" ")[1] : req.headers.authorization;
    if (!authHeader) {
      throw new AppError(401, "Access denied!");
    }
    try {
      const decoded = await jwtHelper.verifyToken(authHeader);
      req.user = decoded;
    } catch {
      throw new AppError(401, "Invalid or expired token!");
    }
    if (!req.user || !roles.includes(req.user.role)) {
      throw new AppError(403, "Forbidden user");
    }
    next();
  };
};
var authMiddlewere = {
  verify
};

// src/modules/event/event.route.ts
var eventRouter = Router2();
eventRouter.post("/", authMiddlewere.verify("organizer"), eventController.createEvent);
eventRouter.get("/", eventController.getAllEvents);
eventRouter.get("/:id", eventController.getSingleEvent);
eventRouter.patch("/:id", authMiddlewere.verify("organizer"), eventController.updateEvent);
eventRouter.delete("/:id", authMiddlewere.verify("organizer"), eventController.deleteEvent);
var event_route_default = eventRouter;

// src/modules/booking/booking.router.ts
import { Router as Router3 } from "express";

// src/modules/booking/booking.service.ts
var booking = async (payLoad, userId) => {
  if (!payLoad || Object.keys(payLoad).length === 0) {
    throw new AppError(400, "Request body is required");
  }
  const { event_id, tickets_booked } = payLoad;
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
  if (result.rows.length === 0) {
    throw new AppError(404, "event not found!");
  }
  ;
  if (userId === event.organizer_id) {
    throw new AppError(403, "User Forbidden");
  }
  if (new Date(event.date) < /* @__PURE__ */ new Date()) {
    throw new AppError(400, "Event date has already passed");
  }
  ;
  if (event.available_seats < tickets_booked) {
    throw new AppError(400, "Sold Out / Insufficient seats");
  }
  ;
  const total_price = event.price * tickets_booked;
  await pool.query(`
        UPDATE events
SET
    available_seats = available_seats - $1,
    updated_at = CURRENT_TIMESTAMP
WHERE id = $2;
        `, [tickets_booked, event_id]);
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
var getBookhistory = async (userId) => {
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
  const bookings = result.rows.map((booking3) => {
    return {
      id: booking3.id,
      event: {
        id: booking3.event_id,
        title: booking3.title,
        date: booking3.date,
        location: booking3.location
      },
      tickets_booked: booking3.tickets_booked,
      total_price: booking3.total_price,
      status: booking3.status,
      created_at: booking3.created_at
    };
  });
  return bookings;
};
var calcelBooking = async (id, userid) => {
  const bookingId = Number(id);
  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    throw new AppError(400, "Invalid booking ID");
  }
  const bookingid = await pool.query(`
        SELECT * FROM bookings WHERE id = $1
        `, [id]);
  if (bookingid.rows.length === 0) {
    throw new AppError(404, "Booking not found");
  }
  const eventId = bookingid.rows[0].event_id;
  const event = await pool.query(`
        SELECT * FROM events WHERE id = $1
        `, [eventId]);
  if (id !== bookingid.rows[0].id) {
    throw new AppError(404, "Event not found!");
  }
  ;
  if (userid !== bookingid.rows[0].attendee_id) {
    throw new AppError(403, "User Forbidden");
  }
  ;
  if (bookingid.rows[0].status === "cancelled") {
    throw new AppError(409, "Booking already cancelled");
  }
  ;
  if (new Date(event.rows[0].date) < /* @__PURE__ */ new Date()) {
    throw new AppError(400, "Cannot cancel booking after event has started");
  }
  ;
  const result = await pool.query(
    `UPDATE bookings
        SET
            status = 'cancelled',
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
        RETURNING *;`,
    [bookingid.rows[0].id]
  );
  await pool.query(
    `UPDATE events
        SET
            available_seats = available_seats + $1,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $2;`,
    [bookingid.rows[0].tickets_booked, bookingid.rows[0].event_id]
  );
  return result.rows[0];
};
var bookingService = {
  booking,
  getBookhistory,
  calcelBooking
};

// src/modules/booking/booking.controller.ts
var booking2 = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    const result = await bookingService.booking(req.body, userId);
    res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: result
    });
  } catch (error) {
    if (error instanceof AppError) {
      return next(error);
    }
    return next(new AppError(500, "Something went wrong"));
  }
};
var getBookhistory2 = async (req, res, next) => {
  const userId = req.user?.id;
  try {
    const result = await bookingService.getBookhistory(userId);
    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result
    });
  } catch (error) {
    return next(new AppError(500, error.message));
  }
};
var calcelBooking2 = async (req, res, next) => {
  const id = req.params.id;
  const userId = req.user?.id;
  try {
    const result = await bookingService.calcelBooking(Number(id), userId);
    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: result
    });
  } catch (error) {
    if (error instanceof AppError) {
      return next(error);
    }
    return next(new AppError(500, "Something went wrong"));
  }
};
var bookingConroller = {
  booking: booking2,
  getBookhistory: getBookhistory2,
  calcelBooking: calcelBooking2
};

// src/modules/booking/booking.router.ts
var bookingRouter = Router3();
bookingRouter.post("/", authMiddlewere.verify("attendee", "organizer"), bookingConroller.booking);
bookingRouter.get("/", authMiddlewere.verify("attendee", "organizer"), bookingConroller.getBookhistory);
bookingRouter.patch("/:id/cancel", authMiddlewere.verify("attendee", "organizer"), bookingConroller.calcelBooking);
var booking_router_default = bookingRouter;

// src/middleware/globalErrorHandler.ts
var globalErrorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";
  res.status(err.statusCode).json({
    success: false,
    message: err.message || "Something went wrong"
  });
};

// src/app.ts
var app = express();
app.use(cors({ origin: "http://localhost:8000" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.get("/", (req, res) => {
  res.send({ message: "Hello World!" });
});
app.use("/api/v1/auth", auth_router_default);
app.use("/api/v1/events", event_route_default);
app.use("/api/v1/bookings", booking_router_default);
app.use(globalErrorHandler);
var app_default = app;

// src/config/initdb.ts
var createTableQuery = `
    CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL CHECK (role IN ('attendee','organizer')) DEFAULT 'attendee',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

   CREATE TABLE IF NOT EXISTS events (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(100) NOT NULL,
    date TIMESTAMP NOT NULL,
    location TEXT NOT NULL,
    total_seats INTEGER NOT NULL
        CHECK (total_seats > 0),
    available_seats INTEGER NOT NULL
        CHECK (
            available_seats >= 0
            AND available_seats <= total_seats
        ),
    price NUMERIC(10, 2) NOT NULL
        CHECK (price >= 0),
    organizer_id INTEGER NOT NULL REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
   
);
CREATE TABLE IF NOT EXISTS bookings (
    id SERIAL PRIMARY KEY,
    event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    attendee_id INTEGER NOT NULL REFERENCES users(id),
    tickets_booked INTEGER NOT NULL CHECK (tickets_booked > 0),
    total_price NUMERIC(10, 2) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'confirmed'
    CHECK (status IN ('confirmed', 'cancelled')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
   
);
   
   
`;
var initDB = async () => {
  await pool.query(createTableQuery);
  console.log("Database created successfully");
};

// src/server.ts
var startServer = async () => {
  try {
    const time = await pool.query("SELECT NOW()");
    console.log(`databse is successfully connectd on : `, time.rows[0].now);
    await initDB();
    app_default.listen(env_default.port, () => {
      console.log(`Server is running on port ${env_default.port}`);
    });
  } catch (error) {
    console.error("Error starting server:", error);
  }
};
startServer();
//# sourceMappingURL=server.js.map