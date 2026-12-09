import type { RequestHandler } from "express";
import { bookingService } from "./booking.service";


const booking : RequestHandler = async (req , res , next) =>{
    try {
                const userId = req.user?.id;
                const result = await bookingService.booking(req.body, userId);
        
                res.status(201).json({
                    status: true,
                    message:"Tickets booked successfully",
                    data: result,
                });


    } catch (error : any) {
        if(error.message === "event nor found!"){
            res.status(404).json({
            status: "error",
            message: error.message,
        })
        };
        if(error.message === "User Forbidden"){
            res.status(403).json({
            status: "error",
            message: error.message,
        })
        };
        if(error.message === "Event date has already passed"){
            res.status(400).json({
            status: "error",
            message: error.message,
        })
        };
        if(error.message === "Sold Out / Insufficient seats"){
            res.status(400).json({
            status: "error",
            message: error.message,
        })
        };


        res.status(404).json({
            status: "error",
            message: error.message,
        })
    }
};

const getBookhistory : RequestHandler = async (req , res , next )=>{

    const userId = req.user?.id;

    try {
        const result = await bookingService.getBookhistory(userId);
    
                res.status(201).json({
                    status: true,
                    message:"Tickets booked successfully",
                    data: result,
                });
    } catch (error : any) {
        res.status(404).json({
            status: "error",
            message: error.message,
        })
    }

};
const calcelBooking : RequestHandler = async (req , res , next )=>{

    const id = req.params.id;
   const userId = req.user?.id;

    try {
        const result = await bookingService.calcelBooking(Number(id), userId);
    
                res.status(201).json({
                    status: true,
                    message:"Tickets booked successfully",
                    data: result,
                });
    } catch (error : any) {



        if(error.message === "Event not found!"){
            res.status(404).json({
            status: "error",
            message: error.message,
        })
        };
        if(error.message === "User Forbidden"){
            res.status(403).json({
            status: "error",
            message: error.message,
        })
        };
        if(error.message === "409 Conflict"){
            res.status(409).json({
            status: "error",
            message: error.message,
        })
        };
        if(error.message === "Cannot cancel booking after event has started"){
            res.status(400).json({
            status: "error",
            message: error.message,
        })
        };
        res.status(404).json({
            status: "error",
            message: error.message,
        })
    }

};




export const bookingConroller = {
    booking,
    getBookhistory,
    calcelBooking
}