"use client";

import { usePathname, useRouter } from "@/lib/i18n/navigation";
import { routing } from "@/lib/i18n/routing";

interface LocaleSwitcherProps {
  locale: string;
}

export default function LocaleSwitcher({ locale }: LocaleSwitcherProps) {
  const pathname = usePathname();
  const router = useRouter();

  function switchLocale(next: string) {
    router.replace(pathname, { locale: next });
  }

  return (
    <div className="flex items-center gap-1 text-sm font-medium">
      {routing.locales.map((loc, i) => (
        <span key={loc} className="flex items-center gap-1">
          {i > 0 && <span className="text-white/20">|</span>}
          <button
            onClick={() => switchLocale(loc)}
            className={
              loc === locale
                ? "text-blue-400 font-semibold"
                : "text-slate-500 hover:text-slate-300"
            }
          >
            {loc === "zh" ? "中文" : "EN"}
          </button>
        </span>
      ))}
    </div>
  );
}
