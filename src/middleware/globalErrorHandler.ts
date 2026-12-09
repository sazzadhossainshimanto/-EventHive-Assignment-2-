import type {
  NextFunction,
  Request,
  Response,
} from "express";

export const globalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error(err);

  const message =
    err instanceof Error
      ? err.message
      : "Internal Server Error";
if(err.message === "Invalid or expire token!"){
    res.status(401).json({
    success: false,
    message,
  });
}
if(err.message === "Access denied!"){
    res.status(401).json({
    success: false,
    message,
  });
}



  res.status(400).json({
    success: false,
    message,
  });
};