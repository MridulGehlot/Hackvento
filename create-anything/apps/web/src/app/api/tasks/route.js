import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// List tasks for current student
export async function GET(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const sourceType = searchParams.get("sourceType");

    let query = `SELECT * FROM tasks WHERE student_id = $1`;
    const params = [userId];
    let paramCount = 2;

    if (status) {
      query += ` AND status = $${paramCount}`;
      params.push(status);
      paramCount++;
    }

    if (sourceType) {
      query += ` AND source_type = $${paramCount}`;
      params.push(sourceType);
      paramCount++;
    }

    query += ` ORDER BY due_date ASC NULLS LAST`;

    const tasks = await sql(query, params);
    return Response.json({ tasks });
  } catch (err) {
    console.error("GET /api/tasks error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// Create custom task
export async function POST(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await request.json();
    const { title, description, dueDate, priority } = body;

    if (!title) {
      return Response.json({ error: "Title is required" }, { status: 400 });
    }

    const result = await sql`
      INSERT INTO tasks (student_id, title, description, source_type, due_date, priority, status)
      VALUES (${userId}, ${title}, ${description || ""}, 'custom', ${dueDate || null}, ${priority || "medium"}, 'pending')
      RETURNING *
    `;

    return Response.json({ task: result[0] });
  } catch (err) {
    console.error("POST /api/tasks error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// Update task
export async function PUT(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await request.json();
    const { taskId, status, title, description, dueDate, priority } = body;

    if (!taskId) {
      return Response.json({ error: "taskId is required" }, { status: 400 });
    }

    const setClauses = [];
    const values = [];
    let paramCount = 1;

    if (status) {
      setClauses.push(`status = $${paramCount++}`);
      values.push(status);
    }
    if (title) {
      setClauses.push(`title = $${paramCount++}`);
      values.push(title);
    }
    if (description !== undefined) {
      setClauses.push(`description = $${paramCount++}`);
      values.push(description);
    }
    if (dueDate !== undefined) {
      setClauses.push(`due_date = $${paramCount++}`);
      values.push(dueDate);
    }
    if (priority) {
      setClauses.push(`priority = $${paramCount++}`);
      values.push(priority);
    }

    if (setClauses.length === 0) {
      return Response.json({ error: "No fields to update" }, { status: 400 });
    }

    values.push(userId);
    values.push(taskId);
    const query = `UPDATE tasks SET ${setClauses.join(", ")} WHERE student_id = $${paramCount++} AND id = $${paramCount} RETURNING *`;
    const result = await sql(query, values);

    if (result.length === 0) {
      return Response.json(
        { error: "Task not found or unauthorized" },
        { status: 404 },
      );
    }

    return Response.json({ task: result[0] });
  } catch (err) {
    console.error("PUT /api/tasks error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
