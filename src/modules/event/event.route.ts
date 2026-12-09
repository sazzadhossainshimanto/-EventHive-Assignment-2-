import { Router } from "express";
import { eventController } from "./event.controller";
import { authMiddlewere } from "../../middleware/auth.middleware";

const eventRouter =  Router();

eventRouter.post("/",authMiddlewere.verify("organizer"), eventController.createEvent);
eventRouter.get("/", eventController.getAllEvents);
eventRouter.get("/:id", eventController.getSingleEvent);
eventRouter.patch("/:id",authMiddlewere.verify("organizer"), eventController.updateEvent);
eventRouter.delete("/:id",authMiddlewere.verify("organizer"), eventController.deleteEvent);


export default eventRouter;