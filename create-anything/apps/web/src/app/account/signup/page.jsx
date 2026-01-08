import { useState } from "react";
import useAuth from "@/utils/useAuth";

export default function SignUpPage() {
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("student");

  const { signUpWithCredentials } = useAuth();

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!email || !password || !fullName) {
      setError("Please fill in all fields");
      setLoading(false);
      return;
    }

    try {
      // Store role and full name in localStorage for onboarding
      localStorage.setItem("pendingRole", role);
      localStorage.setItem("pendingFullName", fullName);

      await signUpWithCredentials({
        email,
        password,
        name: fullName,
        callbackUrl: "/onboarding",
        redirect: true,
      });
    } catch (err) {
      setError("This email is already registered or invalid. Try signing in.");
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#F7F9FC] dark:bg-[#121212]">
      <form
        noValidate
        onSubmit={onSubmit}
        className="w-full max-w-md rounded-xl bg-white dark:bg-[#1E1E1E] border border-[#E7ECF3] dark:border-[#2A2A2A] p-8 shadow-sm"
      >
        <h1 className="mb-2 text-center font-poppins text-2xl font-bold text-[#0B0F1A] dark:text-[#E5E7EB]">
          Create Account
        </h1>
        <p className="mb-8 text-center font-inter text-sm text-[#6D7A8B] dark:text-[#9CA3AF]">
          Join HackVento LMS
        </p>

        <div className="space-y-6">
          <div className="space-y-2">
            <label className="block font-montserrat text-sm font-semibold text-[#04111C] dark:text-[#E5E7EB]">
              Full Name
            </label>
            <input
              required
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter your full name"
              className="w-full rounded-lg border border-[#D7DBE3] dark:border-[#374151] bg-white dark:bg-[#262626] px-4 py-3 font-inter text-sm text-[#04111C] dark:text-[#E5E7EB] placeholder-[#8B93A3] dark:placeholder-[#6B7280] outline-none focus:border-[#30C4B5] focus:ring-1 focus:ring-[#30C4B5]"
            />
          </div>

          <div className="space-y-2">
            <label className="block font-montserrat text-sm font-semibold text-[#04111C] dark:text-[#E5E7EB]">
              Email
            </label>
            <input
              required
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full rounded-lg border border-[#D7DBE3] dark:border-[#374151] bg-white dark:bg-[#262626] px-4 py-3 font-inter text-sm text-[#04111C] dark:text-[#E5E7EB] placeholder-[#8B93A3] dark:placeholder-[#6B7280] outline-none focus:border-[#30C4B5] focus:ring-1 focus:ring-[#30C4B5]"
            />
          </div>

          <div className="space-y-2">
            <label className="block font-montserrat text-sm font-semibold text-[#04111C] dark:text-[#E5E7EB]">
              Password
            </label>
            <input
              required
              name="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a password"
              className="w-full rounded-lg border border-[#D7DBE3] dark:border-[#374151] bg-white dark:bg-[#262626] px-4 py-3 font-inter text-sm text-[#04111C] dark:text-[#E5E7EB] placeholder-[#8B93A3] dark:placeholder-[#6B7280] outline-none focus:border-[#30C4B5] focus:ring-1 focus:ring-[#30C4B5]"
            />
          </div>

          <div className="space-y-2">
            <label className="block font-montserrat text-sm font-semibold text-[#04111C] dark:text-[#E5E7EB]">
              I am a
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-lg border border-[#D7DBE3] dark:border-[#374151] bg-white dark:bg-[#262626] px-4 py-3 font-inter text-sm text-[#04111C] dark:text-[#E5E7EB] outline-none focus:border-[#30C4B5] focus:ring-1 focus:ring-[#30C4B5]"
            >
              <option value="student">Student</option>
              <option value="teacher">Teacher</option>
            </select>
          </div>

          {error && (
            <div className="rounded-lg bg-red-50 dark:bg-red-900/20 p-3 font-inter text-sm text-red-600 dark:text-red-400">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#30C4B5] hover:bg-[#29AF9F] active:bg-[#239E8F] px-4 py-3 font-montserrat text-sm font-semibold text-white transition-colors focus:outline-none focus:ring-2 focus:ring-[#30C4B5] focus:ring-offset-2 disabled:opacity-50"
          >
            {loading ? "Creating Account..." : "Sign Up"}
          </button>

          <p className="text-center font-inter text-sm text-[#6D7A8B] dark:text-[#9CA3AF]">
            Already have an account?{" "}
            <a
              href="/account/signin"
              className="font-semibold text-[#30C4B5] hover:text-[#29AF9F]"
            >
              Sign in
            </a>
          </p>
        </div>
      </form>
    </div>
  );
}
