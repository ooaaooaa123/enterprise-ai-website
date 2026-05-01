import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center px-4">
        <h1 className="text-6xl font-bold text-slate-200">404</h1>
        <p className="mt-4 text-xl font-semibold text-slate-300">页面不存在</p>
        <p className="mt-2 text-slate-500">您访问的页面不存在或已被移动。</p>
        <Link
          href="/zh"
          className="mt-8 inline-flex px-6 py-3 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-500 transition-all shadow-[0_0_20px_rgba(59,130,246,0.3)]"
        >
          返回首页
        </Link>
      </div>
    </div>
  );
}
