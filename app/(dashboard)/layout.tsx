import Link from "next/link";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b px-6 py-4 flex items-center gap-6">
        <Link href="/" className="text-xl font-bold text-gray-900">
          Quai Explorer
        </Link>
        <div className="flex gap-4 ml-8">
          <Link
            href="/dashboard"
            className="text-gray-600 hover:text-gray-900"
          >
            Dashboard
          </Link>
          <Link
            href="/dashboard/blocks"
            className="text-gray-600 hover:text-gray-900"
          >
            Blocks
          </Link>
          <Link
            href="/dashboard/status"
            className="text-gray-600 hover:text-gray-900"
          >
            Status
          </Link>
          <Link
            href="/dashboard/compare"
            className="text-gray-600 hover:text-gray-900"
          >
            Compare
          </Link>
          <Link
            href="/dashboard/demo"
            className="text-purple-600 hover:text-purple-800 font-medium"
          >
            Demo
          </Link>
          <Link
            href="/dashboard/architecture"
            className="text-gray-600 hover:text-gray-900"
          >
            Architecture
          </Link>
        </div>
      </nav>
      {children}
    </div>
  );
}
