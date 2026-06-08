import { pool } from "../db/pool.js";
function isMissingTableError(error) {
    return (typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "42P01");
}
export async function upsertMeetingAttendance(input) {
    try {
        const result = await pool.query(`
      INSERT INTO meeting_room_attendance (
        room_code,
        user_email,
        name,
        first_joined_at,
        last_joined_at
      )
      VALUES ($1, $2, $3, $4, NOW())
      ON CONFLICT (room_code, user_email)
      DO UPDATE SET
        name = EXCLUDED.name,
        last_joined_at = NOW()
      RETURNING
        id,
        room_code,
        user_email,
        name,
        first_joined_at,
        last_joined_at,
        created_at
      `, [input.roomCode, input.userEmail, input.name, input.joinedAt]);
        return result.rows[0];
    }
    catch (error) {
        console.error("Failed to upsert meeting attendance:", error);
        throw error;
    }
}
export async function countMeetingAttendanceByRoom(roomCode) {
    try {
        const result = await pool.query(`
      SELECT COUNT(*)::int AS count
      FROM meeting_room_attendance
      WHERE room_code = $1
      `, [roomCode]);
        return result.rows[0]?.count ?? 0;
    }
    catch (error) {
        if (!isMissingTableError(error)) {
            throw error;
        }
        const fallbackResult = await pool.query(`
      SELECT COUNT(*)::int AS count
      FROM meeting_room_attendance
      WHERE room_code = $1
      `, [roomCode]);
        return fallbackResult.rows[0]?.count ?? 0;
    }
}
export async function listMeetingAttendanceByRoom(roomCode) {
    try {
        const result = await pool.query(`
      SELECT
        id,
        room_code,
        user_email,
        name,
        first_joined_at,
        last_joined_at,
        created_at
      FROM meeting_room_attendance
      WHERE room_code = $1
      ORDER BY first_joined_at ASC, id ASC
      `, [roomCode]);
        return result.rows;
    }
    catch (error) {
        if (!isMissingTableError(error)) {
            throw error;
        }
        throw error;
    }
}
