import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";

interface FooterProps {
  locale: string;
}

export default async function Footer({ locale }: FooterProps) {
  const t = await getTranslations({ locale, namespace: "footer" });
  const nav = await getTranslations({ locale, namespace: "nav" });

  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#050505] border-t border-white/[0.06] text-slate-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="col-span-1 md:col-span-1">
            <span className="text-xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              TechCo
            </span>
            <p className="mt-3 text-sm leading-6">{t("description")}</p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-300 mb-4">
              {t("sections.products")}
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link
                  href="/products/data-platform"
                  className="hover:text-slate-300 transition-colors"
                >
                  智能数据平台
                </Link>
              </li>
              <li>
                <Link
                  href="/products/ai-assistant"
                  className="hover:text-slate-300 transition-colors"
                >
                  AI 智能助手
                </Link>
              </li>
              <li>
                <Link
                  href="/products/cloud-security"
                  className="hover:text-slate-300 transition-colors"
                >
                  云安全管家
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-300 mb-4">
              {t("sections.solutions")}
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link
                  href="/solutions/manufacturing"
                  className="hover:text-slate-300 transition-colors"
                >
                  {locale === "zh" ? "制造业数字化" : "Manufacturing"}
                </Link>
              </li>
              <li>
                <Link
                  href="/solutions/finance"
                  className="hover:text-slate-300 transition-colors"
                >
                  {locale === "zh" ? "金融科技" : "FinTech"}
                </Link>
              </li>
              <li>
                <Link
                  href="/solutions/retail"
                  className="hover:text-slate-300 transition-colors"
                >
                  {locale === "zh" ? "零售业智能升级" : "Retail Intelligence"}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-300 mb-4">
              {t("sections.company")}
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link
                  href="/about"
                  className="hover:text-slate-300 transition-colors"
                >
                  {nav("about")}
                </Link>
              </li>
              <li>
                <Link
                  href="/blog"
                  className="hover:text-slate-300 transition-colors"
                >
                  {nav("blog")}
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-slate-300 transition-colors"
                >
                  {nav("contact")}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/[0.06] flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-slate-600">
          <p>{t("copyright", { year })}</p>
          {locale === "zh" && <p>{t("icp")}</p>}
        </div>
      </div>
    </footer>
  );
}
