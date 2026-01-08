import { useState, useEffect } from "react";
import useUser from "@/utils/useUser";
import {
  BookOpen,
  Calendar,
  Users,
  Target,
  Library,
  CheckSquare,
  TrendingUp,
} from "lucide-react";

export default function StudentDashboard() {
  const { data: user, loading: userLoading } = useUser();
  const [profile, setProfile] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [recommendations, setRecommendations] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileRes, recsRes, tasksRes, coursesRes] = await Promise.all([
          fetch("/api/profile"),
          fetch("/api/ai/study-recommendations"),
          fetch("/api/tasks"),
          fetch("/api/courses"),
        ]);

        if (profileRes.ok) {
          const data = await profileRes.json();
          setProfile(data.profile);

          if (data.profile?.role !== "student") {
            window.location.href = "/dashboard";
          }
        }

        if (recsRes.ok) {
          const data = await recsRes.json();
          setRecommendations(data.recommendations);
        }

        if (tasksRes.ok) {
          const data = await tasksRes.json();
          setTasks(data.tasks);
        }

        if (coursesRes.ok) {
          const data = await coursesRes.json();
          setCourses(data.courses);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (!userLoading && user) {
      fetchData();
    }
  }, [user, userLoading]);

  if (userLoading || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F9FC] dark:bg-[#121212]">
        <div className="font-inter text-[#6D7A8B] dark:text-[#9CA3AF]">
          Loading...
        </div>
      </div>
    );
  }

  const pendingTasks = tasks.filter((t) => t.status === "pending");
  const completedTasks = tasks.filter((t) => t.status === "completed");

  return (
    <div className="min-h-screen bg-[#F7F9FC] dark:bg-[#121212]">
      {/* Header */}
      <div className="border-b border-[#E7ECF3] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E]">
        <div className="mx-auto max-w-7xl px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-poppins text-3xl font-bold text-[#0B0F1A] dark:text-[#E5E7EB]">
                Welcome back, {profile?.full_name || "Student"}! 👋
              </h1>
              <p className="mt-1 font-inter text-sm text-[#6D7A8B] dark:text-[#9CA3AF]">
                Let's make today productive
              </p>
            </div>
            <a
              href="/account/logout"
              className="rounded-lg bg-[#F1F5F9] dark:bg-[#262626] px-4 py-2 font-montserrat text-sm font-semibold text-[#04111C] dark:text-[#E5E7EB] hover:bg-[#E2E8F0] dark:hover:bg-[#333333]"
            >
              Sign Out
            </a>
          </div>

          {/* Stats */}
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl bg-gradient-to-br from-[#30C4B5] to-[#29AF9F] p-4 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-inter text-sm opacity-90">Total Courses</p>
                  <p className="mt-1 font-poppins text-3xl font-bold">
                    {courses.length}
                  </p>
                </div>
                <BookOpen className="h-10 w-10 opacity-80" />
              </div>
            </div>

            <div className="rounded-xl bg-gradient-to-br from-[#FF6B9D] to-[#E85A87] p-4 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-inter text-sm opacity-90">Pending Tasks</p>
                  <p className="mt-1 font-poppins text-3xl font-bold">
                    {pendingTasks.length}
                  </p>
                </div>
                <CheckSquare className="h-10 w-10 opacity-80" />
              </div>
            </div>

            <div className="rounded-xl bg-gradient-to-br from-[#A78BFA] to-[#9333EA] p-4 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-inter text-sm opacity-90">Completed</p>
                  <p className="mt-1 font-poppins text-3xl font-bold">
                    {completedTasks.length}
                  </p>
                </div>
                <TrendingUp className="h-10 w-10 opacity-80" />
              </div>
            </div>

            <div className="rounded-xl bg-gradient-to-br from-[#FBBF24] to-[#F59E0B] p-4 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-inter text-sm opacity-90">
                    Today's Classes
                  </p>
                  <p className="mt-1 font-poppins text-3xl font-bold">
                    {recommendations?.todaysSchedule?.length || 0}
                  </p>
                </div>
                <Calendar className="h-10 w-10 opacity-80" />
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="mt-6 flex gap-2 overflow-x-auto">
            {[
              { id: "overview", label: "Overview", icon: BookOpen },
              { id: "tasks", label: "Tasks", icon: CheckSquare },
              { id: "timetable", label: "Timetable", icon: Calendar },
              { id: "exam-prep", label: "Exam Prep", icon: Target },
              { id: "resources", label: "Resources", icon: Library },
              { id: "connections", label: "Connections", icon: Users },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 font-montserrat text-sm font-semibold transition-colors ${
                  activeTab === tab.id
                    ? "bg-[#30C4B5] text-white"
                    : "bg-white dark:bg-[#262626] text-[#6D7A8B] dark:text-[#9CA3AF] hover:bg-[#F1F5F9] dark:hover:bg-[#333333]"
                }`}
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 py-8">
        {activeTab === "overview" && (
          <OverviewTab
            recommendations={recommendations}
            tasks={tasks}
            courses={courses}
          />
        )}
        {activeTab === "tasks" && (
          <TasksTab tasks={tasks} setTasks={setTasks} />
        )}
        {activeTab === "timetable" && <TimetableTab />}
        {activeTab === "exam-prep" && <ExamPrepTab />}
        {activeTab === "resources" && <ResourcesTab />}
        {activeTab === "connections" && <ConnectionsTab />}
      </div>
    </div>
  );
}

// Overview Tab Component
function OverviewTab({ recommendations, tasks, courses }) {
  const pendingTasks = tasks.filter((t) => t.status === "pending").slice(0, 5);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Today's Plan - AI Recommendations */}
      <div className="lg:col-span-2">
        <div className="rounded-xl border border-[#E7ECF3] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E] p-6">
          <h2 className="font-poppins text-xl font-bold text-[#0B0F1A] dark:text-[#E5E7EB]">
            📚 Today's Plan
          </h2>
          <p className="mt-1 font-inter text-sm text-[#6D7A8B] dark:text-[#9CA3AF]">
            AI-powered study recommendations
          </p>

          {recommendations?.suggestions &&
            recommendations.suggestions.length > 0 && (
              <div className="mt-6 space-y-3">
                {recommendations.suggestions.map((suggestion, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg bg-[#F0FDFA] dark:bg-[#134E4A]/20 border border-[#30C4B5]/20 p-4"
                  >
                    <p className="font-inter text-sm text-[#04111C] dark:text-[#E5E7EB]">
                      {suggestion}
                    </p>
                  </div>
                ))}
              </div>
            )}

          {recommendations?.todaysSchedule &&
            recommendations.todaysSchedule.length > 0 && (
              <div className="mt-6">
                <h3 className="font-montserrat text-sm font-semibold text-[#04111C] dark:text-[#E5E7EB]">
                  Today's Classes
                </h3>
                <div className="mt-3 space-y-2">
                  {recommendations.todaysSchedule.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between rounded-lg bg-[#F7F9FC] dark:bg-[#262626] p-3"
                    >
                      <span className="font-inter text-sm text-[#04111C] dark:text-[#E5E7EB]">
                        {item.course}
                      </span>
                      <span className="font-inter text-xs text-[#6D7A8B] dark:text-[#9CA3AF]">
                        {item.time}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

          {recommendations?.upcomingDeadlines &&
            recommendations.upcomingDeadlines.length > 0 && (
              <div className="mt-6">
                <h3 className="font-montserrat text-sm font-semibold text-[#04111C] dark:text-[#E5E7EB]">
                  Upcoming Deadlines
                </h3>
                <div className="mt-3 space-y-2">
                  {recommendations.upcomingDeadlines.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg bg-[#FEF3F2] dark:bg-[#7F1D1D]/20 border border-[#FF6B9D]/20 p-3"
                    >
                      <p className="font-inter text-sm font-semibold text-[#04111C] dark:text-[#E5E7EB]">
                        {item.assignment}
                      </p>
                      <p className="mt-1 font-inter text-xs text-[#6D7A8B] dark:text-[#9CA3AF]">
                        {item.course} • Due:{" "}
                        {new Date(item.deadline).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
        </div>
      </div>

      {/* Quick Actions & Pending Tasks */}
      <div className="space-y-6">
        {/* Quick Actions */}
        <div className="rounded-xl border border-[#E7ECF3] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E] p-6">
          <h2 className="font-poppins text-lg font-bold text-[#0B0F1A] dark:text-[#E5E7EB]">
            Quick Actions
          </h2>
          <div className="mt-4 space-y-2">
            <button
              onClick={() => (window.location.href = "/student/enroll")}
              className="w-full rounded-lg bg-[#30C4B5] px-4 py-3 text-left font-montserrat text-sm font-semibold text-white hover:bg-[#29AF9F]"
            >
              📖 Enroll in Course
            </button>
            <button
              onClick={() => (window.location.href = "/student/study-planner")}
              className="w-full rounded-lg bg-[#A78BFA] px-4 py-3 text-left font-montserrat text-sm font-semibold text-white hover:bg-[#9333EA]"
            >
              📅 Generate Study Plan
            </button>
          </div>
        </div>

        {/* My Courses */}
        <div className="rounded-xl border border-[#E7ECF3] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E] p-6">
          <h2 className="font-poppins text-lg font-bold text-[#0B0F1A] dark:text-[#E5E7EB]">
            My Courses
          </h2>
          <div className="mt-4 space-y-2">
            {courses.length === 0 ? (
              <p className="font-inter text-sm text-[#6D7A8B] dark:text-[#9CA3AF]">
                No courses enrolled yet
              </p>
            ) : (
              courses.slice(0, 5).map((course) => (
                <div
                  key={course.id}
                  className="rounded-lg bg-[#F7F9FC] dark:bg-[#262626] p-3 hover:bg-[#E7ECF3] dark:hover:bg-[#333333] cursor-pointer"
                >
                  <p className="font-inter text-sm font-semibold text-[#04111C] dark:text-[#E5E7EB]">
                    {course.title}
                  </p>
                  <p className="mt-1 font-inter text-xs text-[#6D7A8B] dark:text-[#9CA3AF]">
                    {course.code}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Pending Tasks */}
        <div className="rounded-xl border border-[#E7ECF3] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E] p-6">
          <h2 className="font-poppins text-lg font-bold text-[#0B0F1A] dark:text-[#E5E7EB]">
            Pending Tasks
          </h2>
          <div className="mt-4 space-y-2">
            {pendingTasks.length === 0 ? (
              <p className="font-inter text-sm text-[#6D7A8B] dark:text-[#9CA3AF]">
                No pending tasks! 🎉
              </p>
            ) : (
              pendingTasks.map((task) => (
                <div
                  key={task.id}
                  className="rounded-lg border border-[#E7ECF3] dark:border-[#374151] p-3"
                >
                  <p className="font-inter text-sm font-semibold text-[#04111C] dark:text-[#E5E7EB]">
                    {task.title}
                  </p>
                  {task.due_date && (
                    <p className="mt-1 font-inter text-xs text-[#6D7A8B] dark:text-[#9CA3AF]">
                      Due: {new Date(task.due_date).toLocaleDateString()}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Tasks Tab Component - Full Task Manager
function TasksTab({ tasks, setTasks }) {
  const [view, setView] = useState("list"); // "list" or "kanban"
  const [filter, setFilter] = useState("all");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    dueDate: "",
    priority: "medium",
  });
  const [creating, setCreating] = useState(false);

  const filteredTasks = tasks.filter((task) => {
    if (filter === "all") return true;
    if (filter === "pending") return task.status === "pending";
    if (filter === "in_progress") return task.status === "in_progress";
    if (filter === "completed") return task.status === "completed";
    if (filter === "high") return task.priority === "high";
    return true;
  });

  const handleCreateTask = async () => {
    if (!newTask.title) return;

    setCreating(true);
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTask.title,
          description: newTask.description,
          dueDate: newTask.dueDate || null,
          priority: newTask.priority,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setTasks([...tasks, data.task]);
        setNewTask({
          title: "",
          description: "",
          dueDate: "",
          priority: "medium",
        });
        setShowCreateModal(false);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCreating(false);
    }
  };

  const handleUpdateTaskStatus = async (taskId, newStatus) => {
    try {
      const res = await fetch("/api/tasks", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId, status: newStatus }),
      });

      if (res.ok) {
        const data = await res.json();
        setTasks(tasks.map((t) => (t.id === taskId ? data.task : t)));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const pendingTasks = filteredTasks.filter((t) => t.status === "pending");
  const inProgressTasks = filteredTasks.filter(
    (t) => t.status === "in_progress",
  );
  const completedTasks = filteredTasks.filter((t) => t.status === "completed");

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-poppins text-2xl font-bold text-[#0B0F1A] dark:text-[#E5E7EB]">
            Task Manager
          </h2>
          <p className="mt-1 font-inter text-sm text-[#6D7A8B] dark:text-[#9CA3AF]">
            Organize and track your assignments and custom tasks
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="rounded-lg bg-[#30C4B5] px-4 py-2 font-montserrat text-sm font-semibold text-white hover:bg-[#29AF9F]"
        >
          + Create Task
        </button>
      </div>

      {/* Filters and View Toggle */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "all", label: "All" },
            { id: "pending", label: "Pending" },
            { id: "in_progress", label: "In Progress" },
            { id: "completed", label: "Completed" },
            { id: "high", label: "High Priority" },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`rounded-lg px-3 py-1.5 font-inter text-xs font-semibold transition-colors ${
                filter === f.id
                  ? "bg-[#30C4B5] text-white"
                  : "bg-white dark:bg-[#262626] text-[#6D7A8B] dark:text-[#9CA3AF] hover:bg-[#F1F5F9] dark:hover:bg-[#333333]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setView("list")}
            className={`rounded-lg px-3 py-1.5 font-inter text-xs font-semibold ${
              view === "list"
                ? "bg-[#30C4B5] text-white"
                : "bg-white dark:bg-[#262626] text-[#6D7A8B]"
            }`}
          >
            List View
          </button>
          <button
            onClick={() => setView("kanban")}
            className={`rounded-lg px-3 py-1.5 font-inter text-xs font-semibold ${
              view === "kanban"
                ? "bg-[#30C4B5] text-white"
                : "bg-white dark:bg-[#262626] text-[#6D7A8B]"
            }`}
          >
            Kanban View
          </button>
        </div>
      </div>

      {/* Task Views */}
      {view === "list" ? (
        <div className="space-y-3">
          {filteredTasks.length === 0 ? (
            <div className="rounded-xl border border-[#E7ECF3] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E] p-12 text-center">
              <p className="font-inter text-sm text-[#6D7A8B] dark:text-[#9CA3AF]">
                No tasks found
              </p>
            </div>
          ) : (
            filteredTasks.map((task) => (
              <div
                key={task.id}
                className="rounded-xl border border-[#E7ECF3] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E] p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-montserrat text-base font-semibold text-[#04111C] dark:text-[#E5E7EB]">
                        {task.title}
                      </h3>
                      <span
                        className={`rounded-full px-2 py-0.5 font-inter text-xs font-semibold ${
                          task.priority === "high"
                            ? "bg-[#FEE2E2] text-[#DC2626]"
                            : task.priority === "medium"
                              ? "bg-[#FEF3C7] text-[#D97706]"
                              : "bg-[#DBEAFE] text-[#2563EB]"
                        }`}
                      >
                        {task.priority}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 font-inter text-xs font-semibold ${
                          task.status === "completed"
                            ? "bg-[#D1FAE5] text-[#059669]"
                            : task.status === "in_progress"
                              ? "bg-[#DDD6FE] text-[#7C3AED]"
                              : "bg-[#E7ECF3] text-[#6D7A8B]"
                        }`}
                      >
                        {task.status.replace("_", " ")}
                      </span>
                    </div>
                    {task.description && (
                      <p className="mt-2 font-inter text-sm text-[#6D7A8B] dark:text-[#9CA3AF]">
                        {task.description}
                      </p>
                    )}
                    {task.due_date && (
                      <p className="mt-2 font-inter text-xs text-[#6D7A8B] dark:text-[#9CA3AF]">
                        Due: {new Date(task.due_date).toLocaleDateString()}
                      </p>
                    )}
                  </div>

                  <select
                    value={task.status}
                    onChange={(e) =>
                      handleUpdateTaskStatus(task.id, e.target.value)
                    }
                    className="ml-4 rounded-lg border border-[#D7DBE3] dark:border-[#374151] bg-white dark:bg-[#262626] px-3 py-1.5 font-inter text-xs text-[#04111C] dark:text-[#E5E7EB]"
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Pending Column */}
          <div className="rounded-xl border border-[#E7ECF3] dark:border-[#2A2A2A] bg-[#FEF3F2] dark:bg-[#1E1E1E] p-4">
            <h3 className="font-montserrat text-sm font-bold text-[#DC2626] dark:text-[#F87171]">
              Pending ({pendingTasks.length})
            </h3>
            <div className="mt-4 space-y-3">
              {pendingTasks.map((task) => (
                <div
                  key={task.id}
                  className="rounded-lg border border-[#E7ECF3] dark:border-[#374151] bg-white dark:bg-[#262626] p-3 cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => handleUpdateTaskStatus(task.id, "in_progress")}
                >
                  <p className="font-inter text-sm font-semibold text-[#04111C] dark:text-[#E5E7EB]">
                    {task.title}
                  </p>
                  {task.due_date && (
                    <p className="mt-1 font-inter text-xs text-[#6D7A8B] dark:text-[#9CA3AF]">
                      {new Date(task.due_date).toLocaleDateString()}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* In Progress Column */}
          <div className="rounded-xl border border-[#E7ECF3] dark:border-[#2A2A2A] bg-[#F5F3FF] dark:bg-[#1E1E1E] p-4">
            <h3 className="font-montserrat text-sm font-bold text-[#7C3AED] dark:text-[#A78BFA]">
              In Progress ({inProgressTasks.length})
            </h3>
            <div className="mt-4 space-y-3">
              {inProgressTasks.map((task) => (
                <div
                  key={task.id}
                  className="rounded-lg border border-[#E7ECF3] dark:border-[#374151] bg-white dark:bg-[#262626] p-3 cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => handleUpdateTaskStatus(task.id, "completed")}
                >
                  <p className="font-inter text-sm font-semibold text-[#04111C] dark:text-[#E5E7EB]">
                    {task.title}
                  </p>
                  {task.due_date && (
                    <p className="mt-1 font-inter text-xs text-[#6D7A8B] dark:text-[#9CA3AF]">
                      {new Date(task.due_date).toLocaleDateString()}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Completed Column */}
          <div className="rounded-xl border border-[#E7ECF3] dark:border-[#2A2A2A] bg-[#ECFDF5] dark:bg-[#1E1E1E] p-4">
            <h3 className="font-montserrat text-sm font-bold text-[#059669] dark:text-[#34D399]">
              Completed ({completedTasks.length})
            </h3>
            <div className="mt-4 space-y-3">
              {completedTasks.map((task) => (
                <div
                  key={task.id}
                  className="rounded-lg border border-[#E7ECF3] dark:border-[#374151] bg-white dark:bg-[#262626] p-3"
                >
                  <p className="font-inter text-sm font-semibold text-[#04111C] dark:text-[#E5E7EB] line-through opacity-60">
                    {task.title}
                  </p>
                  {task.due_date && (
                    <p className="mt-1 font-inter text-xs text-[#6D7A8B] dark:text-[#9CA3AF]">
                      {new Date(task.due_date).toLocaleDateString()}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Create Task Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl border border-[#E7ECF3] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E] p-6">
            <h3 className="font-poppins text-xl font-bold text-[#0B0F1A] dark:text-[#E5E7EB]">
              Create New Task
            </h3>

            <div className="mt-6 space-y-4">
              <div>
                <label className="block font-montserrat text-sm font-semibold text-[#04111C] dark:text-[#E5E7EB]">
                  Title
                </label>
                <input
                  type="text"
                  value={newTask.title}
                  onChange={(e) =>
                    setNewTask({ ...newTask, title: e.target.value })
                  }
                  placeholder="Task title"
                  className="mt-2 w-full rounded-lg border border-[#D7DBE3] dark:border-[#374151] bg-white dark:bg-[#262626] px-4 py-2 font-inter text-sm"
                />
              </div>

              <div>
                <label className="block font-montserrat text-sm font-semibold text-[#04111C] dark:text-[#E5E7EB]">
                  Description (optional)
                </label>
                <textarea
                  value={newTask.description}
                  onChange={(e) =>
                    setNewTask({ ...newTask, description: e.target.value })
                  }
                  placeholder="Task description"
                  rows={3}
                  className="mt-2 w-full rounded-lg border border-[#D7DBE3] dark:border-[#374151] bg-white dark:bg-[#262626] px-4 py-2 font-inter text-sm"
                />
              </div>

              <div>
                <label className="block font-montserrat text-sm font-semibold text-[#04111C] dark:text-[#E5E7EB]">
                  Due Date (optional)
                </label>
                <input
                  type="date"
                  value={newTask.dueDate}
                  onChange={(e) =>
                    setNewTask({ ...newTask, dueDate: e.target.value })
                  }
                  className="mt-2 w-full rounded-lg border border-[#D7DBE3] dark:border-[#374151] bg-white dark:bg-[#262626] px-4 py-2 font-inter text-sm"
                />
              </div>

              <div>
                <label className="block font-montserrat text-sm font-semibold text-[#04111C] dark:text-[#E5E7EB]">
                  Priority
                </label>
                <select
                  value={newTask.priority}
                  onChange={(e) =>
                    setNewTask({ ...newTask, priority: e.target.value })
                  }
                  className="mt-2 w-full rounded-lg border border-[#D7DBE3] dark:border-[#374151] bg-white dark:bg-[#262626] px-4 py-2 font-inter text-sm"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={handleCreateTask}
                disabled={creating || !newTask.title}
                className="flex-1 rounded-lg bg-[#30C4B5] px-4 py-2 font-montserrat text-sm font-semibold text-white hover:bg-[#29AF9F] disabled:opacity-50"
              >
                {creating ? "Creating..." : "Create Task"}
              </button>
              <button
                onClick={() => setShowCreateModal(false)}
                className="flex-1 rounded-lg bg-[#F1F5F9] dark:bg-[#262626] px-4 py-2 font-montserrat text-sm font-semibold text-[#04111C] dark:text-[#E5E7EB]"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TimetableTab() {
  return (
    <div className="rounded-xl border border-[#E7ECF3] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E] p-6">
      <h2 className="font-poppins text-xl font-bold text-[#0B0F1A] dark:text-[#E5E7EB]">
        Timetable
      </h2>
      <p className="mt-2 font-inter text-sm text-[#6D7A8B] dark:text-[#9CA3AF]">
        Timetable loading...
      </p>
    </div>
  );
}

function ExamPrepTab() {
  return (
    <div className="rounded-xl border border-[#E7ECF3] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E] p-6">
      <h2 className="font-poppins text-xl font-bold text-[#0B0F1A] dark:text-[#E5E7EB]">
        Exam Preparation
      </h2>
      <p className="mt-2 font-inter text-sm text-[#6D7A8B] dark:text-[#9CA3AF]">
        Exam roadmap loading...
      </p>
    </div>
  );
}

function ResourcesTab() {
  return (
    <div className="rounded-xl border border-[#E7ECF3] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E] p-6">
      <h2 className="font-poppins text-xl font-bold text-[#0B0F1A] dark:text-[#E5E7EB]">
        Learning Resources
      </h2>
      <p className="mt-2 font-inter text-sm text-[#6D7A8B] dark:text-[#9CA3AF]">
        Resources loading...
      </p>
    </div>
  );
}

function ConnectionsTab() {
  return (
    <div className="rounded-xl border border-[#E7ECF3] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E] p-6">
      <h2 className="font-poppins text-xl font-bold text-[#0B0F1A] dark:text-[#E5E7EB]">
        Peer Connections
      </h2>
      <p className="mt-2 font-inter text-sm text-[#6D7A8B] dark:text-[#9CA3AF]">
        Connections loading...
      </p>
    </div>
  );
}
