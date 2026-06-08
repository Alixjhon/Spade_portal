import { AppError } from "../lib/appError.js";
export function errorHandler(error, _req, res, _next) {
    if (error instanceof AppError) {
        res.status(error.statusCode).json({ message: error.message });
        return;
    }
    console.error(error);
    res.status(500).json({ message: "Internal server error." });
}
