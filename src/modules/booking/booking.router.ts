import { Router } from "express";
import { bookingConroller } from "./booking.controller";
import { authMiddlewere } from "../../middleware/auth.middleware";

const bookingRouter =  Router();

bookingRouter.post('/',authMiddlewere.verify("attendee", "organizer"), bookingConroller.booking)
bookingRouter.get('/',authMiddlewere.verify("attendee", "organizer"), bookingConroller.getBookhistory)
bookingRouter.patch('/:id/cancel',authMiddlewere.verify("attendee", "organizer"), bookingConroller.calcelBooking)



export default bookingRouter ;