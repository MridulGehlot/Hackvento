import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// Get single course
export async function GET(request, { params }) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const courseId = params.id;
    const result = await sql`
      SELECT * FROM courses WHERE id = ${courseId}
    `;

    if (result.length === 0) {
      return Response.json({ error: "Course not found" }, { status: 404 });
    }

    return Response.json({ course: result[0] });
  } catch (err) {
    console.error("GET /api/courses/[id] error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// Update course (teachers only)
export async function PUT(request, { params }) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const courseId = params.id;
    const body = await request.json();
    const { title, description, code } = body;

    // Check if course exists and user is the teacher
    const existing = await sql`
      SELECT * FROM courses WHERE id = ${courseId} AND teacher_id = ${userId}
    `;

    if (existing.length === 0) {
      return Response.json(
        { error: "Course not found or unauthorized" },
        { status: 404 },
      );
    }

    const setClauses = [];
    const values = [];
    let paramCount = 1;

    if (title) {
      setClauses.push(`title = $${paramCount++}`);
      values.push(title);
    }
    if (description !== undefined) {
      setClauses.push(`description = $${paramCount++}`);
      values.push(description);
    }
    if (code) {
      setClauses.push(`code = $${paramCount++}`);
      values.push(code);
    }

    if (setClauses.length === 0) {
      return Response.json({ error: "No fields to update" }, { status: 400 });
    }

    values.push(courseId);
    const query = `UPDATE courses SET ${setClauses.join(", ")} WHERE id = $${paramCount} RETURNING *`;
    const result = await sql(query, values);

    return Response.json({ course: result[0] });
  } catch (err) {
    console.error("PUT /api/courses/[id] error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// Delete course (teachers only)
export async function DELETE(request, { params }) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const courseId = params.id;

    await sql`
      DELETE FROM courses WHERE id = ${courseId} AND teacher_id = ${userId}
    `;

    return Response.json({ success: true });
  } catch (err) {
    console.error("DELETE /api/courses/[id] error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
