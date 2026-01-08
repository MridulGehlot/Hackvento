import { useState, useEffect } from "react";
import useUser from "@/utils/useUser";

export default function OnboardingPage() {
  const { data: user, loading: userLoading } = useUser();
  const [role, setRole] = useState("");
  const [fullName, setFullName] = useState("");
  const [interests, setInterests] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const pendingRole = localStorage.getItem("pendingRole");
      const pendingFullName = localStorage.getItem("pendingFullName");

      if (pendingRole) setRole(pendingRole);
      if (pendingFullName) setFullName(pendingFullName);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const res = await fetch("/api/profile/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          fullName,
          interests: interests
            .split(",")
            .map((i) => i.trim())
            .filter(Boolean),
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to set up profile");
      }

      // Clear localStorage
      localStorage.removeItem("pendingRole");
      localStorage.removeItem("pendingFullName");

      // Redirect to dashboard
      window.location.href = "/dashboard";
    } catch (err) {
      console.error(err);
      setError("Failed to set up profile. Please try again.");
      setSaving(false);
    }
  };

  if (userLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F9FC] dark:bg-[#121212]">
        <div className="font-inter text-[#6D7A8B] dark:text-[#9CA3AF]">
          Loading...
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#F7F9FC] dark:bg-[#121212]">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-xl bg-white dark:bg-[#1E1E1E] border border-[#E7ECF3] dark:border-[#2A2A2A] p-8 shadow-sm"
      >
        <h1 className="mb-2 text-center font-poppins text-2xl font-bold text-[#0B0F1A] dark:text-[#E5E7EB]">
          Complete Your Profile
        </h1>
        <p className="mb-8 text-center font-inter text-sm text-[#6D7A8B] dark:text-[#9CA3AF]">
          Tell us a bit more about yourself
        </p>

        <div className="space-y-6">
          <div className="space-y-2">
            <label className="block font-montserrat text-sm font-semibold text-[#04111C] dark:text-[#E5E7EB]">
              Full Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
              required
              className="w-full rounded-lg border border-[#D7DBE3] dark:border-[#374151] bg-white dark:bg-[#262626] px-4 py-3 font-inter text-sm text-[#04111C] dark:text-[#E5E7EB] placeholder-[#8B93A3] dark:placeholder-[#6B7280] outline-none focus:border-[#30C4B5] focus:ring-1 focus:ring-[#30C4B5]"
            />
          </div>

          <div className="space-y-2">
            <label className="block font-montserrat text-sm font-semibold text-[#04111C] dark:text-[#E5E7EB]">
              Role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              required
              className="w-full rounded-lg border border-[#D7DBE3] dark:border-[#374151] bg-white dark:bg-[#262626] px-4 py-3 font-inter text-sm text-[#04111C] dark:text-[#E5E7EB] outline-none focus:border-[#30C4B5] focus:ring-1 focus:ring-[#30C4B5]"
            >
              <option value="">Select your role</option>
              <option value="student">Student</option>
              <option value="teacher">Teacher</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="block font-montserrat text-sm font-semibold text-[#04111C] dark:text-[#E5E7EB]">
              Interests{" "}
              <span className="font-normal text-[#6D7A8B] dark:text-[#9CA3AF]">
                (optional)
              </span>
            </label>
            <input
              type="text"
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
              placeholder="e.g., Programming, AI, Web Development (comma separated)"
              className="w-full rounded-lg border border-[#D7DBE3] dark:border-[#374151] bg-white dark:bg-[#262626] px-4 py-3 font-inter text-sm text-[#04111C] dark:text-[#E5E7EB] placeholder-[#8B93A3] dark:placeholder-[#6B7280] outline-none focus:border-[#30C4B5] focus:ring-1 focus:ring-[#30C4B5]"
            />
          </div>

          {error && (
            <div className="rounded-lg bg-red-50 dark:bg-red-900/20 p-3 font-inter text-sm text-red-600 dark:text-red-400">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-lg bg-[#30C4B5] hover:bg-[#29AF9F] active:bg-[#239E8F] px-4 py-3 font-montserrat text-sm font-semibold text-white transition-colors focus:outline-none focus:ring-2 focus:ring-[#30C4B5] focus:ring-offset-2 disabled:opacity-50"
          >
            {saving ? "Setting up..." : "Complete Setup"}
          </button>
        </div>
      </form>
    </div>
  );
}
