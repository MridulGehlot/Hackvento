import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// Get resources
export async function GET(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get("courseId");
    const resourceType = searchParams.get("type");

    let query = `
      SELECT r.*, c.title as course_title
      FROM resources r
      INNER JOIN courses c ON r.course_id = c.id
      WHERE 1=1
    `;
    const params = [];
    let paramCount = 1;

    if (courseId) {
      query += ` AND r.course_id = $${paramCount}`;
      params.push(courseId);
      paramCount++;
    }

    if (resourceType) {
      query += ` AND r.resource_type = $${paramCount}`;
      params.push(resourceType);
      paramCount++;
    }

    query += ` ORDER BY r.created_at DESC`;

    const resources = await sql(query, params);
    return Response.json({ resources });
  } catch (err) {
    console.error("GET /api/resources error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
