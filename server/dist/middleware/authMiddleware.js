import { AppError } from "../lib/appError.js";
import { verifyAuthToken } from "../lib/authToken.js";
const OFFICER_ROLES = new Set([
    "Admin",
    "president",
    "vice-president",
    "secretary",
    "asst-secretary",
    "treasurer",
    "pio",
]);
export function requireAuth(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        throw new AppError("Authentication required.", 401);
    }
    const token = authHeader.substring(7);
    const payload = verifyAuthToken(token);
    if (!payload) {
        throw new AppError("Invalid authentication token.", 401);
    }
    req.user = {
        email: payload.email,
        role: payload.role,
        name: payload.name,
    };
    next();
}
export function requireAdmin(req, res, next) {
    requireAuth(req, res, () => {
        const user = req.user;
        if (!user || user.role !== "president") {
            throw new AppError("President access required.", 403);
        }
        next();
    });
}
export function requirePresident(req, res, next) {
    requireAuth(req, res, () => {
        const user = req.user;
        if (!user || user.role !== "president") {
            throw new AppError("Only the president can assign project activities.", 403);
        }
        next();
    });
}
export function requireOfficer(req, res, next) {
    requireAuth(req, res, () => {
        const user = req.user;
        if (!user || !OFFICER_ROLES.has(user.role)) {
            throw new AppError("Officer access required.", 403);
        }
        next();
    });
}
export function getAuthenticatedUser(req) {
    const user = req.user;
    if (!user) {
        throw new AppError("Authentication required.", 401);
    }
    return user;
}
