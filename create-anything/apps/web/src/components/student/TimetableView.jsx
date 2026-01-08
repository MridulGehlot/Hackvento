import { useState, useEffect } from "react";
import { Clock } from "lucide-react";

export default function TimetableView() {
  const [timetable, setTimetable] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTimetable = async () => {
      try {
        const res = await fetch("/api/timetable");
        if (res.ok) {
          const data = await res.json();
          setTimetable(data.timetable);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchTimetable();
  }, []);

  if (loading) {
    return (
      <div className="font-inter text-sm text-[#6D7A8B]">
        Loading timetable...
      </div>
    );
  }

  const days = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  const groupedByDay = {};

  timetable.forEach((entry) => {
    if (!groupedByDay[entry.day_of_week]) {
      groupedByDay[entry.day_of_week] = [];
    }
    groupedByDay[entry.day_of_week].push(entry);
  });

  return (
    <div>
      <div className="mb-6">
        <h2 className="font-poppins text-2xl font-bold text-[#0B0F1A] dark:text-[#E5E7EB]">
          Weekly Timetable
        </h2>
        <p className="mt-1 font-inter text-sm text-[#6D7A8B] dark:text-[#9CA3AF]">
          Your class schedule for the week
        </p>
      </div>

      {Object.keys(groupedByDay).length === 0 ? (
        <div className="rounded-xl border border-[#E7ECF3] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E] p-12 text-center">
          <p className="font-inter text-sm text-[#6D7A8B] dark:text-[#9CA3AF]">
            No timetable entries found. Enroll in courses to see your schedule.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {days.map((day, idx) => {
            const entries = groupedByDay[idx] || [];
            if (entries.length === 0) return null;

            return (
              <div
                key={idx}
                className="rounded-xl border border-[#E7ECF3] dark:border-[#2A2A2A] bg-white dark:bg-[#1E1E1E] p-6"
              >
                <h3 className="font-montserrat text-lg font-bold text-[#0B0F1A] dark:text-[#E5E7EB]">
                  {day}
                </h3>
                <div className="mt-4 space-y-3">
                  {entries.map((entry) => (
                    <div
                      key={entry.id}
                      className="rounded-lg border border-[#E7ECF3] dark:border-[#374151] bg-[#F7F9FC] dark:bg-[#262626] p-4"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-montserrat text-sm font-semibold text-[#04111C] dark:text-[#E5E7EB]">
                            {entry.course_title}
                          </p>
                          <p className="mt-1 font-inter text-xs text-[#6D7A8B] dark:text-[#9CA3AF]">
                            {entry.course_code}
                          </p>
                          {entry.room && (
                            <p className="mt-1 font-inter text-xs text-[#6D7A8B] dark:text-[#9CA3AF]">
                              📍 {entry.room}
                            </p>
                          )}
                          {entry.online_link && (
                            <a
                              href={entry.online_link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-1 inline-block font-inter text-xs text-[#30C4B5] hover:underline"
                            >
                              🔗 Join Online
                            </a>
                          )}
                        </div>
                        <div className="flex items-center gap-1 rounded-lg bg-[#30C4B5]/10 px-3 py-1">
                          <Clock className="h-3 w-3 text-[#30C4B5]" />
                          <span className="font-inter text-xs font-semibold text-[#30C4B5]">
                            {entry.start_time.slice(0, 5)} -{" "}
                            {entry.end_time.slice(0, 5)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
