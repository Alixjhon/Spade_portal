import { pool } from "../db/pool.js";
export async function getMeetingRoomRecordByCode(roomCode) {
    const result = await pool.query(`SELECT id, room_code, title, host_name, status, created_at
     FROM meeting_rooms
     WHERE room_code = $1
     LIMIT 1`, [roomCode]);
    return result.rows[0] ?? null;
}
export async function countMeetingRoomsByCode(roomCode) {
    const result = await pool.query("SELECT COUNT(*)::int AS count FROM meeting_rooms WHERE room_code = $1", [roomCode]);
    return result.rows[0].count;
}
export async function createMeetingRoomRecord(input) {
    const result = await pool.query(`INSERT INTO meeting_rooms (room_code, title, host_name)
     VALUES ($1, $2, $3)
     RETURNING id, room_code, title, host_name, status, created_at`, [input.roomCode, input.title, input.hostName]);
    return result.rows[0];
}
export async function listMeetingRoomRecords() {
    const result = await pool.query(`SELECT id, room_code, title, host_name, status, created_at
     FROM meeting_rooms
     WHERE status = 'active'
     ORDER BY created_at DESC, id DESC`);
    return result.rows;
}
export async function deleteMeetingRoomRecordByCode(roomCode) {
    const result = await pool.query(`DELETE FROM meeting_rooms
     WHERE room_code = $1
     RETURNING room_code`, [roomCode]);
    return result.rows[0] ?? null;
}
