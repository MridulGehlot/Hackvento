import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// Get student's exam progress
export async function GET(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get("courseId");

    let query;
    let params = [userId];

    if (courseId) {
      query = `
        SELECT ep.*, c.title as course_title
        FROM exam_progress ep
        INNER JOIN courses c ON ep.course_id = c.id
        WHERE ep.student_id = $1 AND ep.course_id = $2
        ORDER BY ep.stage
      `;
      params.push(courseId);
    } else {
      query = `
        SELECT ep.*, c.title as course_title
        FROM exam_progress ep
        INNER JOIN courses c ON ep.course_id = c.id
        WHERE ep.student_id = $1
        ORDER BY ep.course_id, ep.stage
      `;
    }

    const progress = await sql(query, params);
    return Response.json({ progress });
  } catch (err) {
    console.error("GET /api/exam-progress error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// Update exam progress (complete stage, earn XP)
export async function POST(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await request.json();
    const { courseId, stage, xpPoints } = body;

    if (!courseId || !stage) {
      return Response.json(
        { error: "courseId and stage are required" },
        { status: 400 },
      );
    }

    // Check if progress entry exists
    const existing = await sql`
      SELECT * FROM exam_progress
      WHERE student_id = ${userId} AND course_id = ${courseId} AND stage = ${stage}
    `;

    if (existing.length > 0) {
      // Update existing
      const result = await sql`
        UPDATE exam_progress
        SET completed = true, xp_points = xp_points + ${xpPoints || 10}
        WHERE student_id = ${userId} AND course_id = ${courseId} AND stage = ${stage}
        RETURNING *
      `;
      return Response.json({ progress: result[0] });
    } else {
      // Create new
      const result = await sql`
        INSERT INTO exam_progress (student_id, course_id, stage, xp_points, completed)
        VALUES (${userId}, ${courseId}, ${stage}, ${xpPoints || 10}, true)
        RETURNING *
      `;
      return Response.json({ progress: result[0] });
    }
  } catch (err) {
    console.error("POST /api/exam-progress error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
