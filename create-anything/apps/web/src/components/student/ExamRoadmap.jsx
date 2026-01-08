import { useState, useEffect } from "react";
import { Trophy, Target, Award, Zap } from "lucide-react";

export default function ExamRoadmap() {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);

  const examStages = [
    { id: "basics", name: "Master Basics", xp: 50, icon: "📚" },
    { id: "practice", name: "Practice Problems", xp: 75, icon: "✍️" },
    { id: "pyqs", name: "Solve PYQs", xp: 100, icon: "📝" },
    { id: "mock", name: "Mock Tests", xp: 150, icon: "🎯" },
    { id: "revision", name: "Final Revision", xp: 200, icon: "🔁" },
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [coursesRes, progressRes] = await Promise.all([
          fetch("/api/courses"),
          fetch("/api/exam-progress"),
        ]);

        if (coursesRes.ok) {
          const data = await coursesRes.json();
          setCourses(data.courses);
          if (data.courses.length > 0) {
            setSelectedCourse(data.courses[0].id);
          }
        }

        if (progressRes.ok) {
          const data = await progressRes.json();
          setProgress(data.progress);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const completeStage = async (stage) => {
    if (!selectedCourse) return;

    try {
      const res = await fetch("/api/exam-progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: selectedCourse,
          stage: stage.id,
          xpPoints: stage.xp,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setProgress([...progress, data.progress]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getCourseProgress = (courseId) => {
    return progress.filter((p) => p.course_id === courseId);
  };

  const getTotalXP = (courseId) => {
    return getCourseProgress(courseId).reduce(
      (sum, p) => sum + (p.xp_points || 0),
      0,
    );
  };

  const isStageCompleted = (courseId, stageId) => {
    return getCourseProgress(courseId).some(
      (p) => p.stage === stageId && p.completed,
    );
  };

  if (loading) {
    return (
      <div className="font-inter text-sm text-[#6D7A8B]">
        Loading exam roadmap...
      </div>
    );
  }

  if (courses.length === 0) {
    return (
      <div className="rounded-xl border border-[#E7ECF3] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E] p-12 text-center">
        <p className="font-inter text-sm text-[#6D7A8B] dark:text-[#9CA3AF]">
          Enroll in courses to start your exam preparation journey
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="font-poppins text-2xl font-bold text-[#0B0F1A] dark:text-[#E5E7EB]">
            Gamified Exam Roadmap 🎮
          </h2>
          <p className="mt-1 font-inter text-sm text-[#6D7A8B] dark:text-[#9CA3AF]">
            Complete stages to earn XP and unlock achievements
          </p>
        </div>
      </div>

      {/* Course Selector */}
      <div className="mb-6">
        <select
          value={selectedCourse || ""}
          onChange={(e) => setSelectedCourse(Number(e.target.value))}
          className="rounded-lg border border-[#D7DBE3] dark:border-[#374151] bg-white dark:bg-[#262626] px-4 py-2 font-inter text-sm"
        >
          {courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.title} - {getTotalXP(course.id)} XP
            </option>
          ))}
        </select>
      </div>

      {/* XP Progress Bar */}
      {selectedCourse && (
        <div className="mb-8 rounded-xl border border-[#E7ECF3] dark:border-[#2A2A2A] bg-gradient-to-r from-[#30C4B5] to-[#A78BFA] p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Trophy className="h-6 w-6" />
                <span className="font-poppins text-2xl font-bold">
                  {getTotalXP(selectedCourse)} XP
                </span>
              </div>
              <p className="mt-1 font-inter text-sm opacity-90">
                Total Experience Points
              </p>
            </div>
            <div className="text-right">
              <p className="font-poppins text-3xl font-bold">
                {
                  getCourseProgress(selectedCourse).filter((p) => p.completed)
                    .length
                }
              </p>
              <p className="mt-1 font-inter text-sm opacity-90">
                Stages Completed
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Exam Stages Roadmap */}
      <div className="space-y-4">
        {examStages.map((stage, idx) => {
          const isCompleted =
            selectedCourse && isStageCompleted(selectedCourse, stage.id);
          const isLocked =
            idx > 0 &&
            selectedCourse &&
            !isStageCompleted(selectedCourse, examStages[idx - 1].id);

          return (
            <div
              key={stage.id}
              className={`rounded-xl border p-6 transition-all ${
                isCompleted
                  ? "border-[#059669] bg-[#ECFDF5] dark:bg-[#064E3B]"
                  : isLocked
                    ? "border-[#E7ECF3] dark:border-[#374151] bg-[#F7F9FC] dark:bg-[#1E1E1E] opacity-50"
                    : "border-[#30C4B5] bg-white dark:bg-[#1E1E1E] hover:shadow-lg"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div
                    className={`flex h-16 w-16 items-center justify-center rounded-full text-3xl ${
                      isCompleted
                        ? "bg-[#D1FAE5] dark:bg-[#065F46]"
                        : isLocked
                          ? "bg-[#F1F5F9] dark:bg-[#262626]"
                          : "bg-[#F0FDFA] dark:bg-[#134E4A]"
                    }`}
                  >
                    {stage.icon}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-montserrat text-lg font-bold text-[#0B0F1A] dark:text-[#E5E7EB]">
                        {stage.name}
                      </h3>
                      {isCompleted && (
                        <Award className="h-5 w-5 text-[#059669]" />
                      )}
                      {isLocked && (
                        <span className="font-inter text-sm text-[#6D7A8B]">
                          🔒 Locked
                        </span>
                      )}
                    </div>
                    <p className="mt-1 flex items-center gap-1 font-inter text-sm text-[#6D7A8B] dark:text-[#9CA3AF]">
                      <Zap className="h-4 w-4 text-[#FBBF24]" />
                      {stage.xp} XP Points
                    </p>
                  </div>
                </div>

                {!isCompleted && !isLocked && (
                  <button
                    onClick={() => completeStage(stage)}
                    className="rounded-lg bg-[#30C4B5] px-6 py-2 font-montserrat text-sm font-semibold text-white hover:bg-[#29AF9F]"
                  >
                    Complete
                  </button>
                )}

                {isCompleted && (
                  <div className="rounded-lg bg-[#D1FAE5] dark:bg-[#065F46] px-6 py-2 font-montserrat text-sm font-semibold text-[#059669] dark:text-[#34D399]">
                    ✓ Completed
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Achievement Badges */}
      {selectedCourse && getTotalXP(selectedCourse) > 0 && (
        <div className="mt-8 rounded-xl border border-[#E7ECF3] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E] p-6">
          <h3 className="font-montserrat text-lg font-bold text-[#0B0F1A] dark:text-[#E5E7EB]">
            🏆 Achievements Unlocked
          </h3>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {getTotalXP(selectedCourse) >= 50 && (
              <div className="rounded-lg border border-[#E7ECF3] dark:border-[#374151] bg-[#F7F9FC] dark:bg-[#262626] p-4 text-center">
                <div className="text-3xl">🌟</div>
                <p className="mt-2 font-inter text-xs font-semibold text-[#04111C] dark:text-[#E5E7EB]">
                  First Steps
                </p>
              </div>
            )}
            {getTotalXP(selectedCourse) >= 200 && (
              <div className="rounded-lg border border-[#E7ECF3] dark:border-[#374151] bg-[#F7F9FC] dark:bg-[#262626] p-4 text-center">
                <div className="text-3xl">⚡</div>
                <p className="mt-2 font-inter text-xs font-semibold text-[#04111C] dark:text-[#E5E7EB]">
                  Power Learner
                </p>
              </div>
            )}
            {getTotalXP(selectedCourse) >= 500 && (
              <div className="rounded-lg border border-[#E7ECF3] dark:border-[#374151] bg-[#F7F9FC] dark:bg-[#262626] p-4 text-center">
                <div className="text-3xl">🚀</div>
                <p className="mt-2 font-inter text-xs font-semibold text-[#04111C] dark:text-[#E5E7EB]">
                  Exam Master
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
