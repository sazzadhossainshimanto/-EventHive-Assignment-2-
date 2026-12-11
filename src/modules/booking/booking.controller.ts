import type { RequestHandler } from "express";
import { bookingService } from "./booking.service";
import { AppError } from "../../errors/AppError";


const booking : RequestHandler = async (req , res , next) =>{

    
    try {
                const userId = req.user?.id;
                const result = await bookingService.booking(req.body, userId);
        
                res.status(201).json({
                    success: true,
                    message:"Tickets booked successfully",
                    data: result,
                });


    } catch (error : any) {
    if (error instanceof AppError) {
        return next(error);
    }

    return next(new AppError(500, "Something went wrong"));
}
};

const getBookhistory : RequestHandler = async (req , res , next )=>{

    const userId = req.user?.id;

    try {
        const result = await bookingService.getBookhistory(userId);
    
                res.status(200).json({
                    success: true,
                    message:"Bookings retrieved successfully",
                    data: result,
                });
    } catch (error : any) {
        return next(new AppError(500, error.message));
    }

};
const calcelBooking : RequestHandler = async (req , res , next )=>{

   const id = req.params.id;
   const userId = req.user?.id;

    try {
        const result = await bookingService.calcelBooking(Number(id), userId);
    
                res.status(200).json({
                    success: true,
                    message:"Booking cancelled successfully",
                    data: result,
                });
    } catch (error : any)  {
    if (error instanceof AppError) {
        return next(error);
    }

    return next(new AppError(500, "Something went wrong"));
}

};




export const bookingConroller = {
    booking,
    getBookhistory,
    calcelBooking
}