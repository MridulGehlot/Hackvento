import { useEffect, useState } from "react";
import useUser from "@/utils/useUser";

export default function DashboardPage() {
  const { data: user, loading: userLoading } = useUser();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch("/api/profile");
        if (res.ok) {
          const data = await res.json();
          setProfile(data.profile);

          // Redirect based on role
          if (data.profile?.role === "teacher") {
            window.location.href = "/teacher/dashboard";
          } else if (data.profile?.role === "student") {
            window.location.href = "/student/dashboard";
          } else {
            // No profile exists, redirect to onboarding
            window.location.href = "/onboarding";
          }
        } else {
          window.location.href = "/onboarding";
        }
      } catch (err) {
        console.error(err);
        window.location.href = "/onboarding";
      } finally {
        setLoading(false);
      }
    };

    if (!userLoading && user) {
      fetchProfile();
    } else if (!userLoading && !user) {
      window.location.href = "/account/signin";
    }
  }, [user, userLoading]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F9FC] dark:bg-[#121212]">
      <div className="font-inter text-[#6D7A8B] dark:text-[#9CA3AF]">
        Loading...
      </div>
    </div>
  );
}
