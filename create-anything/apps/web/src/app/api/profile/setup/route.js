import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function POST(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await request.json();
    const { role, fullName, interests } = body;

    if (!role || !fullName) {
      return Response.json(
        { error: "Role and full name are required" },
        { status: 400 },
      );
    }

    // Check if profile already exists
    const existing = await sql`
      SELECT * FROM user_profiles WHERE user_id = ${userId}
    `;

    if (existing.length > 0) {
      return Response.json(
        { error: "Profile already exists" },
        { status: 400 },
      );
    }

    // Create user profile
    const result = await sql`
      INSERT INTO user_profiles (user_id, role, full_name, email, interests)
      VALUES (${userId}, ${role}, ${fullName}, ${session.user.email}, ${interests || []})
      RETURNING *
    `;

    return Response.json({ success: true, profile: result[0] });
  } catch (err) {
    console.error("POST /api/profile/setup error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
