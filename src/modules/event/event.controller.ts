import type { RequestHandler } from "express";
import { eventService } from "./event.service";
import { AppError } from "../../errors/AppError";


const createEvent : RequestHandler = async (req, res, next) => {

    try {
        const userId = req.user?.id;
        const result = await eventService.creatEventIntoDB(req.body, userId);
        

        res.status(201).json({
            success: true,
            message: "Event created successfully",
            data: result.rows[0]
        })


    } catch (error : any)  {
    if (error instanceof AppError) {
        throw error;
    }

    throw new AppError(500, "Something went wrong");
}


};

const getAllEvents : RequestHandler = async (req, res, next) =>{
    try {

        const result = await eventService.getallBooks(req.query.search as string)

        res.status(200).json({
           "success": true,
           "message": "Events retrieved successfully",
            data: result
        })
    } catch (error : any ) {

        if (error.message === "event not found") {
        return next(new AppError(400, error.message));}
            return next(new AppError(500,  error instanceof Error ? error.message : "An error occurred"));
       
    }
};
const getSingleEvent : RequestHandler = async (req, res, next)=>{

    try {

     const id = req.params.id;
          
       
        const result = await eventService.getsingleEvent(id as string);

         res.status(200).json({
            "success": true,
            "message": "Event retrieved successfully",
            data: result
        })
    } catch (error: any){
    if (error instanceof AppError) {
        return next(error);
    }

    return next(new AppError(500, "Something went wrong"));
}
} ;

const updateEvent : RequestHandler = async (req, res, next) => {

    try {
         const id = req.params.id;

       
        const result = await eventService.updateEvent( id as string, req.body, req.user?.id);

        res.status(200).json({
            success: true,
            message: "Event updated successfully",
            data: result.rows[0]
        })


    } catch (error : any) {
    if (error instanceof AppError) {
        return next(error);
    }

    return next(new AppError(500, "Something went wrong"));
}};

const deleteEvent: RequestHandler = async (req, res, next) => {
    try {
        if (!req.user?.id) {
            throw new AppError(401, "Unauthorized");
        }

        await eventService.deleteEvent(
            req.params.id as string,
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



export const eventController = {
    createEvent,
    getAllEvents,
    getSingleEvent,
    updateEvent,
    deleteEvent
}