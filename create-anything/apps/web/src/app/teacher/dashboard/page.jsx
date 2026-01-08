import { useState, useEffect } from "react";
import useUser from "@/utils/useUser";
import {
  BookOpen,
  Users,
  FileText,
  Calendar,
  BarChart3,
  Settings,
} from "lucide-react";

export default function TeacherDashboard() {
  const { data: user, loading: userLoading } = useUser();
  const [profile, setProfile] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [courses, setCourses] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const profileRes = await fetch("/api/profile");
        if (profileRes.ok) {
          const data = await profileRes.json();
          setProfile(data.profile);

          if (data.profile?.role !== "teacher") {
            window.location.href = "/dashboard";
          }
        }

        // Fetch teacher's courses
        const coursesRes = await fetch("/api/courses");
        if (coursesRes.ok) {
          const data = await coursesRes.json();
          setCourses(data.courses);
        }

        // Calculate stats
        setStats({
          totalCourses: courses.length,
          totalStudents: 0, // Will be calculated from enrollments
          totalAssignments: 0,
          pendingSubmissions: 0,
        });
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

  return (
    <div className="min-h-screen bg-[#F7F9FC] dark:bg-[#121212]">
      {/* Header */}
      <div className="border-b border-[#E7ECF3] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E]">
        <div className="mx-auto max-w-7xl px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-poppins text-3xl font-bold text-[#0B0F1A] dark:text-[#E5E7EB]">
                Welcome, {profile?.full_name || "Teacher"}! 👨‍🏫
              </h1>
              <p className="mt-1 font-inter text-sm text-[#6D7A8B] dark:text-[#9CA3AF]">
                Manage your courses and students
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
                  <p className="font-inter text-sm opacity-90">My Courses</p>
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
                  <p className="font-inter text-sm opacity-90">
                    Total Students
                  </p>
                  <p className="mt-1 font-poppins text-3xl font-bold">0</p>
                </div>
                <Users className="h-10 w-10 opacity-80" />
              </div>
            </div>

            <div className="rounded-xl bg-gradient-to-br from-[#A78BFA] to-[#9333EA] p-4 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-inter text-sm opacity-90">Assignments</p>
                  <p className="mt-1 font-poppins text-3xl font-bold">0</p>
                </div>
                <FileText className="h-10 w-10 opacity-80" />
              </div>
            </div>

            <div className="rounded-xl bg-gradient-to-br from-[#FBBF24] to-[#F59E0B] p-4 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-inter text-sm opacity-90">
                    Pending Reviews
                  </p>
                  <p className="mt-1 font-poppins text-3xl font-bold">0</p>
                </div>
                <BarChart3 className="h-10 w-10 opacity-80" />
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="mt-6 flex gap-2 overflow-x-auto">
            {[
              { id: "overview", label: "Overview", icon: BookOpen },
              { id: "courses", label: "My Courses", icon: BookOpen },
              { id: "assignments", label: "Assignments", icon: FileText },
              { id: "students", label: "Students", icon: Users },
              { id: "schedule", label: "Schedule", icon: Calendar },
              { id: "analytics", label: "Analytics", icon: BarChart3 },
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
        {activeTab === "overview" && <OverviewTab courses={courses} />}
        {activeTab === "courses" && (
          <CoursesTab courses={courses} setCourses={setCourses} />
        )}
        {activeTab === "assignments" && <AssignmentsTab courses={courses} />}
        {activeTab === "students" && <StudentsTab courses={courses} />}
        {activeTab === "schedule" && <ScheduleTab courses={courses} />}
        {activeTab === "analytics" && <AnalyticsTab courses={courses} />}
      </div>
    </div>
  );
}

// Overview Tab
function OverviewTab({ courses }) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <div className="rounded-xl border border-[#E7ECF3] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E] p-6">
          <h2 className="font-poppins text-xl font-bold text-[#0B0F1A] dark:text-[#E5E7EB]">
            📚 Recent Activity
          </h2>
          <p className="mt-1 font-inter text-sm text-[#6D7A8B] dark:text-[#9CA3AF]">
            Latest updates from your courses
          </p>

          <div className="mt-6 space-y-3">
            <div className="rounded-lg bg-[#F7F9FC] dark:bg-[#262626] p-4">
              <p className="font-inter text-sm text-[#6D7A8B] dark:text-[#9CA3AF]">
                No recent activity yet. Start by creating a course!
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="rounded-xl border border-[#E7ECF3] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E] p-6">
          <h2 className="font-poppins text-lg font-bold text-[#0B0F1A] dark:text-[#E5E7EB]">
            Quick Actions
          </h2>
          <div className="mt-4 space-y-2">
            <button
              onClick={() => (window.location.href = "/teacher/create-course")}
              className="w-full rounded-lg bg-[#30C4B5] px-4 py-3 text-left font-montserrat text-sm font-semibold text-white hover:bg-[#29AF9F]"
            >
              ➕ Create New Course
            </button>
            <button
              onClick={() =>
                (window.location.href = "/teacher/create-assignment")
              }
              className="w-full rounded-lg bg-[#A78BFA] px-4 py-3 text-left font-montserrat text-sm font-semibold text-white hover:bg-[#9333EA]"
            >
              📝 Create Assignment
            </button>
            <button
              onClick={() => (window.location.href = "/teacher/create-quiz")}
              className="w-full rounded-lg bg-[#FF6B9D] px-4 py-3 text-left font-montserrat text-sm font-semibold text-white hover:bg-[#E85A87]"
            >
              🎯 Create Quiz
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-[#E7ECF3] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E] p-6">
          <h2 className="font-poppins text-lg font-bold text-[#0B0F1A] dark:text-[#E5E7EB]">
            My Courses
          </h2>
          <div className="mt-4 space-y-2">
            {courses.length === 0 ? (
              <p className="font-inter text-sm text-[#6D7A8B] dark:text-[#9CA3AF]">
                No courses created yet
              </p>
            ) : (
              courses.map((course) => (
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
      </div>
    </div>
  );
}

// Courses Tab
function CoursesTab({ courses, setCourses }) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newCourse, setNewCourse] = useState({
    title: "",
    description: "",
    code: "",
  });
  const [creating, setCreating] = useState(false);

  const handleCreateCourse = async () => {
    if (!newCourse.title || !newCourse.code) return;

    setCreating(true);
    try {
      const res = await fetch("/api/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newCourse),
      });

      if (res.ok) {
        const data = await res.json();
        setCourses([...courses, data.course]);
        setNewCourse({ title: "", description: "", code: "" });
        setShowCreateModal(false);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="font-poppins text-2xl font-bold text-[#0B0F1A] dark:text-[#E5E7EB]">
            My Courses
          </h2>
          <p className="mt-1 font-inter text-sm text-[#6D7A8B] dark:text-[#9CA3AF]">
            Manage your teaching courses
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="rounded-lg bg-[#30C4B5] px-4 py-2 font-montserrat text-sm font-semibold text-white hover:bg-[#29AF9F]"
        >
          + Create Course
        </button>
      </div>

      {courses.length === 0 ? (
        <div className="rounded-xl border border-[#E7ECF3] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E] p-12 text-center">
          <p className="font-inter text-sm text-[#6D7A8B] dark:text-[#9CA3AF]">
            No courses created yet. Click "Create Course" to get started!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <div
              key={course.id}
              className="rounded-xl border border-[#E7ECF3] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E] p-6 hover:shadow-lg transition-shadow cursor-pointer"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-montserrat text-lg font-bold text-[#0B0F1A] dark:text-[#E5E7EB]">
                    {course.title}
                  </h3>
                  <p className="mt-1 font-inter text-xs text-[#6D7A8B] dark:text-[#9CA3AF]">
                    {course.code}
                  </p>
                </div>
              </div>
              {course.description && (
                <p className="mt-3 font-inter text-sm text-[#6D7A8B] dark:text-[#9CA3AF]">
                  {course.description}
                </p>
              )}
              <div className="mt-4 flex gap-2">
                <button className="flex-1 rounded-lg bg-[#F7F9FC] dark:bg-[#262626] px-3 py-2 font-inter text-xs font-semibold text-[#04111C] dark:text-[#E5E7EB] hover:bg-[#E7ECF3] dark:hover:bg-[#333333]">
                  View Details
                </button>
                <button className="flex-1 rounded-lg bg-[#30C4B5] px-3 py-2 font-inter text-xs font-semibold text-white hover:bg-[#29AF9F]">
                  Manage
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Course Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl border border-[#E7ECF3] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E] p-6">
            <h3 className="font-poppins text-xl font-bold text-[#0B0F1A] dark:text-[#E5E7EB]">
              Create New Course
            </h3>

            <div className="mt-6 space-y-4">
              <div>
                <label className="block font-montserrat text-sm font-semibold text-[#04111C] dark:text-[#E5E7EB]">
                  Course Title
                </label>
                <input
                  type="text"
                  value={newCourse.title}
                  onChange={(e) =>
                    setNewCourse({ ...newCourse, title: e.target.value })
                  }
                  placeholder="e.g. Introduction to Computer Science"
                  className="mt-2 w-full rounded-lg border border-[#D7DBE3] dark:border-[#374151] bg-white dark:bg-[#262626] px-4 py-2 font-inter text-sm"
                />
              </div>

              <div>
                <label className="block font-montserrat text-sm font-semibold text-[#04111C] dark:text-[#E5E7EB]">
                  Course Code
                </label>
                <input
                  type="text"
                  value={newCourse.code}
                  onChange={(e) =>
                    setNewCourse({ ...newCourse, code: e.target.value })
                  }
                  placeholder="e.g. CS101"
                  className="mt-2 w-full rounded-lg border border-[#D7DBE3] dark:border-[#374151] bg-white dark:bg-[#262626] px-4 py-2 font-inter text-sm"
                />
              </div>

              <div>
                <label className="block font-montserrat text-sm font-semibold text-[#04111C] dark:text-[#E5E7EB]">
                  Description (optional)
                </label>
                <textarea
                  value={newCourse.description}
                  onChange={(e) =>
                    setNewCourse({ ...newCourse, description: e.target.value })
                  }
                  placeholder="Course description"
                  rows={3}
                  className="mt-2 w-full rounded-lg border border-[#D7DBE3] dark:border-[#374151] bg-white dark:bg-[#262626] px-4 py-2 font-inter text-sm"
                />
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={handleCreateCourse}
                disabled={creating || !newCourse.title || !newCourse.code}
                className="flex-1 rounded-lg bg-[#30C4B5] px-4 py-2 font-montserrat text-sm font-semibold text-white hover:bg-[#29AF9F] disabled:opacity-50"
              >
                {creating ? "Creating..." : "Create Course"}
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

// Placeholder Tabs
function AssignmentsTab({ courses }) {
  return (
    <div className="rounded-xl border border-[#E7ECF3] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E] p-6">
      <h2 className="font-poppins text-xl font-bold text-[#0B0F1A] dark:text-[#E5E7EB]">
        Assignments
      </h2>
      <p className="mt-2 font-inter text-sm text-[#6D7A8B] dark:text-[#9CA3AF]">
        Create and manage assignments for your courses
      </p>
    </div>
  );
}

function StudentsTab({ courses }) {
  return (
    <div className="rounded-xl border border-[#E7ECF3] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E] p-6">
      <h2 className="font-poppins text-xl font-bold text-[#0B0F1A] dark:text-[#E5E7EB]">
        Students
      </h2>
      <p className="mt-2 font-inter text-sm text-[#6D7A8B] dark:text-[#9CA3AF]">
        View and manage enrolled students
      </p>
    </div>
  );
}

function ScheduleTab({ courses }) {
  return (
    <div className="rounded-xl border border-[#E7ECF3] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E] p-6">
      <h2 className="font-poppins text-xl font-bold text-[#0B0F1A] dark:text-[#E5E7EB]">
        Schedule
      </h2>
      <p className="mt-2 font-inter text-sm text-[#6D7A8B] dark:text-[#9CA3AF]">
        Manage class schedule and timetable
      </p>
    </div>
  );
}

function AnalyticsTab({ courses }) {
  return (
    <div className="rounded-xl border border-[#E7ECF3] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E] p-6">
      <h2 className="font-poppins text-xl font-bold text-[#0B0F1A] dark:text-[#E5E7EB]">
        Analytics
      </h2>
      <p className="mt-2 font-inter text-sm text-[#6D7A8B] dark:text-[#9CA3AF]">
        View student performance and course analytics
      </p>
    </div>
  );
}
