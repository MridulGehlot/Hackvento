import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// List assignments for a course
export async function GET(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get("courseId");

    if (!courseId) {
      return Response.json({ error: "courseId is required" }, { status: 400 });
    }

    const assignments = await sql`
      SELECT * FROM assignments WHERE course_id = ${courseId} ORDER BY deadline ASC
    `;

    return Response.json({ assignments });
  } catch (err) {
    console.error("GET /api/assignments error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// Create assignment (teachers only)
export async function POST(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await request.json();
    const { courseId, title, description, deadline, maxMarks } = body;

    if (!courseId || !title || !deadline) {
      return Response.json(
        { error: "courseId, title, and deadline are required" },
        { status: 400 },
      );
    }

    // Verify teacher owns the course
    const courses = await sql`
      SELECT * FROM courses WHERE id = ${courseId} AND teacher_id = ${userId}
    `;

    if (courses.length === 0) {
      return Response.json(
        { error: "Course not found or unauthorized" },
        { status: 403 },
      );
    }

    const result = await sql`
      INSERT INTO assignments (course_id, title, description, deadline, max_marks)
      VALUES (${courseId}, ${title}, ${description || ""}, ${deadline}, ${maxMarks || 100})
      RETURNING *
    `;

    // Auto-create tasks for enrolled students
    const enrollments = await sql`
      SELECT student_id FROM enrollments WHERE course_id = ${courseId}
    `;

    for (const enrollment of enrollments) {
      await sql`
        INSERT INTO tasks (student_id, title, description, source_type, source_id, due_date, priority, status)
        VALUES (${enrollment.student_id}, ${title}, ${description || ""}, 'assignment', ${result[0].id}, ${deadline}, 'medium', 'pending')
      `;
    }

    return Response.json({ assignment: result[0] });
  } catch (err) {
    console.error("POST /api/assignments error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
