import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <p className="text-6xl font-extrabold text-blue-600">404</p>
      <h1 className="mt-3 text-2xl font-bold text-slate-900">
        Không tìm thấy trang
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">
        Trang bạn đang tìm không tồn tại hoặc đã bị di chuyển.
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          href="/"
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          Về trang chủ
        </Link>
        <Link
          href="/cars"
          className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Xem danh sách xe
        </Link>
      </div>
    </div>
  );
}
