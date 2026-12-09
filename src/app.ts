import express from 'express';
import cors from "cors";
import authRouter from './modules/auth/auth.router';
import eventRouter from './modules/event/event.route';
import bookingRouter from './modules/booking/booking.router';
import { globalErrorHandler } from './middleware/globalErrorHandler';
const app = express();

app.use(cors({origin: "http://localhost:8000"}))
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res.send({message : 'Hello World!'})
})

app.use('/api/v1/auth', authRouter);
app.use('/api/v1/events', eventRouter);
app.use('/api/v1/bookings', bookingRouter);


app.use(globalErrorHandler);


export default app;