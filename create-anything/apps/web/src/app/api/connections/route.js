import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// Get connections and connection requests
export async function GET(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // Get all connections (both directions)
    const connections = await sql`
      SELECT c.*, 
        CASE 
          WHEN c.student1_id = ${userId} THEN p2.full_name
          ELSE p1.full_name
        END as peer_name,
        CASE 
          WHEN c.student1_id = ${userId} THEN p2.user_id
          ELSE p1.user_id
        END as peer_id,
        CASE 
          WHEN c.student1_id = ${userId} THEN p2.interests
          ELSE p1.interests
        END as peer_interests
      FROM connections c
      INNER JOIN user_profiles p1 ON c.student1_id = p1.user_id
      INNER JOIN user_profiles p2 ON c.student2_id = p2.user_id
      WHERE (c.student1_id = ${userId} OR c.student2_id = ${userId})
      ORDER BY c.created_at DESC
    `;

    // Get potential connections (students with similar interests)
    const profile = await sql`
      SELECT interests FROM user_profiles WHERE user_id = ${userId}
    `;

    let suggestions = [];
    if (
      profile.length > 0 &&
      profile[0].interests &&
      profile[0].interests.length > 0
    ) {
      suggestions = await sql`
        SELECT DISTINCT p.user_id, p.full_name, p.interests
        FROM user_profiles p
        WHERE p.role = 'student'
          AND p.user_id != ${userId}
          AND p.interests && ${profile[0].interests}
          AND NOT EXISTS (
            SELECT 1 FROM connections c
            WHERE (c.student1_id = ${userId} AND c.student2_id = p.user_id)
               OR (c.student2_id = ${userId} AND c.student1_id = p.user_id)
          )
        LIMIT 10
      `;
    }

    return Response.json({ connections, suggestions });
  } catch (err) {
    console.error("GET /api/connections error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// Send connection request
export async function POST(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await request.json();
    const { peerId } = body;

    if (!peerId) {
      return Response.json({ error: "peerId is required" }, { status: 400 });
    }

    // Check if connection already exists
    const existing = await sql`
      SELECT * FROM connections
      WHERE (student1_id = ${userId} AND student2_id = ${peerId})
         OR (student1_id = ${peerId} AND student2_id = ${userId})
    `;

    if (existing.length > 0) {
      return Response.json(
        { error: "Connection already exists" },
        { status: 400 },
      );
    }

    const result = await sql`
      INSERT INTO connections (student1_id, student2_id, status)
      VALUES (${userId}, ${peerId}, 'pending')
      RETURNING *
    `;

    return Response.json({ connection: result[0] });
  } catch (err) {
    console.error("POST /api/connections error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// Accept/reject connection request
export async function PUT(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await request.json();
    const { connectionId, status } = body;

    if (!connectionId || !status) {
      return Response.json(
        { error: "connectionId and status are required" },
        { status: 400 },
      );
    }

    // Only the receiver (student2) can accept/reject
    const result = await sql`
      UPDATE connections
      SET status = ${status}
      WHERE id = ${connectionId} AND student2_id = ${userId}
      RETURNING *
    `;

    if (result.length === 0) {
      return Response.json(
        { error: "Connection not found or unauthorized" },
        { status: 404 },
      );
    }

    return Response.json({ connection: result[0] });
  } catch (err) {
    console.error("PUT /api/connections error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
