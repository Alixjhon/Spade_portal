import { toDateOnly } from "../lib/date.js";
export function mapApplicant(record) {
    return {
        id: record.id,
        name: record.name,
        email: record.email,
        role: record.role,
        location: record.location,
        course: record.course,
        yearLevel: record.year_level,
        contactNumber: record.contact_number,
        profilePictureUrl: record.profile_picture_url,
        status: record.status,
        appliedDate: toDateOnly(record.applied_at),
    };
}
