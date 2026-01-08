export default function HomePage() {
  if (typeof window !== "undefined") {
    window.location.href = "/dashboard";
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F9FC] dark:bg-[#121212]">
      <div className="font-inter text-[#6D7A8B] dark:text-[#9CA3AF]">
        Redirecting...
      </div>
    </div>
  );
}
