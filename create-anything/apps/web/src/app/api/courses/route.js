import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// List all courses (for teachers, their courses; for students, enrolled courses)
export async function GET(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // Get user profile to determine role
    const profiles = await sql`
      SELECT role FROM user_profiles WHERE user_id = ${userId}
    `;

    if (profiles.length === 0) {
      return Response.json({ error: "Profile not found" }, { status: 404 });
    }

    const role = profiles[0].role;
    let courses;

    if (role === "teacher") {
      // Get courses created by this teacher
      courses = await sql`
        SELECT * FROM courses WHERE teacher_id = ${userId} ORDER BY created_at DESC
      `;
    } else {
      // Get courses the student is enrolled in
      courses = await sql`
        SELECT c.* FROM courses c
        INNER JOIN enrollments e ON c.id = e.course_id
        WHERE e.student_id = ${userId}
        ORDER BY e.enrolled_at DESC
      `;
    }

    return Response.json({ courses });
  } catch (err) {
    console.error("GET /api/courses error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// Create new course (teachers only)
export async function POST(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await request.json();
    const { title, description, code } = body;

    if (!title || !code) {
      return Response.json(
        { error: "Title and code are required" },
        { status: 400 },
      );
    }

    // Check if user is a teacher
    const profiles = await sql`
      SELECT role FROM user_profiles WHERE user_id = ${userId}
    `;

    if (profiles.length === 0 || profiles[0].role !== "teacher") {
      return Response.json(
        { error: "Only teachers can create courses" },
        { status: 403 },
      );
    }

    const result = await sql`
      INSERT INTO courses (title, description, code, teacher_id)
      VALUES (${title}, ${description || ""}, ${code}, ${userId})
      RETURNING *
    `;

    return Response.json({ course: result[0] });
  } catch (err) {
    console.error("POST /api/courses error", err);
    if (err.message?.includes("unique")) {
      return Response.json(
        { error: "Course code already exists" },
        { status: 400 },
      );
    }
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
