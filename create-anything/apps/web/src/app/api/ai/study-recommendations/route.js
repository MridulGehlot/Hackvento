import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// AI-based study recommendations (mock AI logic)
export async function GET(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // Get user's timetable for today
    const today = new Date();
    const dayOfWeek = today.getDay();

    // Get courses scheduled for today
    const timetable = await sql`
      SELECT c.title, c.id, t.start_time, t.end_time
      FROM timetable_entries t
      INNER JOIN courses c ON t.course_id = c.id
      INNER JOIN enrollments e ON c.id = e.course_id
      WHERE e.student_id = ${userId} AND t.day_of_week = ${dayOfWeek}
      ORDER BY t.start_time
    `;

    // Get pending tasks
    const tasks = await sql`
      SELECT * FROM tasks
      WHERE student_id = ${userId} AND status != 'completed'
      ORDER BY due_date ASC NULLS LAST
      LIMIT 5
    `;

    // Get upcoming assignments
    const assignments = await sql`
      SELECT a.*, c.title as course_title
      FROM assignments a
      INNER JOIN courses c ON a.course_id = c.id
      INNER JOIN enrollments e ON c.id = e.course_id
      WHERE e.student_id = ${userId} AND a.deadline > NOW()
      ORDER BY a.deadline ASC
      LIMIT 3
    `;

    // Mock AI recommendation logic
    const recommendations = {
      todaysSchedule: timetable.map((t) => ({
        course: t.title,
        time: `${t.start_time} - ${t.end_time}`,
      })),
      priorityTasks: tasks.slice(0, 3).map((t) => ({
        title: t.title,
        dueDate: t.due_date,
        priority: t.priority,
      })),
      upcomingDeadlines: assignments.map((a) => ({
        assignment: a.title,
        course: a.course_title,
        deadline: a.deadline,
      })),
      suggestions: [],
    };

    // Generate AI-like suggestions
    if (assignments.length > 0) {
      const nearestDeadline = new Date(assignments[0].deadline);
      const daysUntil = Math.ceil(
        (nearestDeadline - new Date()) / (1000 * 60 * 60 * 24),
      );

      if (daysUntil <= 3) {
        recommendations.suggestions.push(
          `⚠️ Focus on "${assignments[0].title}" - due in ${daysUntil} days!`,
        );
      }
    }

    if (timetable.length > 0) {
      recommendations.suggestions.push(
        `📚 Today you have ${timetable.length} classes. Review materials for ${timetable[0].title}`,
      );
    }

    if (tasks.filter((t) => t.priority === "high").length > 0) {
      recommendations.suggestions.push(
        `🎯 You have ${tasks.filter((t) => t.priority === "high").length} high-priority tasks. Complete them first!`,
      );
    }

    return Response.json({ recommendations });
  } catch (err) {
    console.error("GET /api/ai/study-recommendations error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
