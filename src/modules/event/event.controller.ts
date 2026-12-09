import type { RequestHandler } from "express";
import { eventService } from "./event.service";


const createEvent : RequestHandler = async (req, res, next) => {

    try {
        const userId = req.user?.id;
        const result = await eventService.creatEventIntoDB(req.body, userId);
        

        res.status(201).json({
            status: true,
            message: "event created successfully",
            data: result.rows[0]
        })


    } catch (error : any) {
        res.status(404).json({
            status: "error",
            message: error.message,
        })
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
        return res.status(400).json({
            success: false,
            message: error.message
        });}

        res.status(404).json({
            status: "error",
            message: error instanceof Error ? error.message : "An error occurred"
        })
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
    } catch (error) {
        res.status(404).json({
            status: "error",
            message: error instanceof Error ? error.message : "An error occurred"
        })
    }
} ;

const updateEvent : RequestHandler = async (req, res, next) => {

    try {
         const id = req.params.id;
        const result = await eventService.updateEvent( id as string, req.body);

        res.status(201).json({
            status: true,
            message: "update event  successfully",
            data: result.rows[0]
        })


    } catch (error : any) {
        res.status(404).json({
            status: "error",
            message: error.message,
        })
    };};
const deleteEvent : RequestHandler = async (req, res, next) => {

    try {
         const id = req.params.id;
        const result = await eventService.deleteEvent( id as string);

        res.status(201).json({
            status: true,
            message: "Event deleted successfully",
            data: result 
        })


    } catch (error : any) {
        res.status(404).json({
            status: "error",
            message: error.message,
        })
    }


};

export const eventController = {
    createEvent,
    getAllEvents,
    getSingleEvent,
    updateEvent,
    deleteEvent
}