import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// Get student's timetable
export async function GET(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // Get all timetable entries for enrolled courses
    const entries = await sql`
      SELECT t.*, c.title as course_title, c.code as course_code
      FROM timetable_entries t
      INNER JOIN courses c ON t.course_id = c.id
      INNER JOIN enrollments e ON c.id = e.course_id
      WHERE e.student_id = ${userId}
      ORDER BY t.day_of_week, t.start_time
    `;

    return Response.json({ timetable: entries });
  } catch (err) {
    console.error("GET /api/timetable error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
