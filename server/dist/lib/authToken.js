import crypto from "node:crypto";
import { env } from "../config/env.js";
const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7;
function toBase64Url(value) {
    return Buffer.from(value, "utf8").toString("base64url");
}
function fromBase64Url(value) {
    return Buffer.from(value, "base64url").toString("utf8");
}
function sign(value) {
    return crypto.createHmac("sha256", env.jwtSecret).update(value).digest("base64url");
}
export function createAuthToken(input) {
    const now = Math.floor(Date.now() / 1000);
    const header = {
        alg: "HS256",
        typ: "JWT",
    };
    const payload = {
        email: input.email,
        role: input.role,
        name: input.name,
        iat: now,
        exp: now + TOKEN_TTL_SECONDS,
    };
    const encodedHeader = toBase64Url(JSON.stringify(header));
    const encodedPayload = toBase64Url(JSON.stringify(payload));
    const signedValue = `${encodedHeader}.${encodedPayload}`;
    const signature = sign(signedValue);
    return `${signedValue}.${signature}`;
}
export function verifyAuthToken(token) {
    const tokenParts = token.split(".");
    if (tokenParts.length !== 3) {
        return null;
    }
    const [encodedHeader, encodedPayload, signature] = tokenParts;
    if (!encodedHeader || !encodedPayload || !signature) {
        return null;
    }
    const expectedSignature = sign(`${encodedHeader}.${encodedPayload}`);
    const signatureBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expectedSignature);
    if (signatureBuffer.length !== expectedBuffer.length) {
        return null;
    }
    if (!crypto.timingSafeEqual(signatureBuffer, expectedBuffer)) {
        return null;
    }
    try {
        const header = JSON.parse(fromBase64Url(encodedHeader));
        if (header.alg !== "HS256" || header.typ !== "JWT") {
            return null;
        }
        const payload = JSON.parse(fromBase64Url(encodedPayload));
        if (!payload.email || !payload.role || !payload.name || !payload.iat || !payload.exp) {
            return null;
        }
        if (payload.exp < Math.floor(Date.now() / 1000)) {
            return null;
        }
        return payload;
    }
    catch {
        return null;
    }
}
