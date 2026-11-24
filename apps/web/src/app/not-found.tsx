export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0A0A0A] text-[#F4F4F5]">
      <h2 className="text-xl font-semibold tracking-tight">404 - Page Not Found</h2>
      <a href="/" className="mt-4 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#0A0A0A] hover:bg-[#E4E4E7] transition duration-150">
        Return to Workspace
      </a>
    </div>
  );
}
