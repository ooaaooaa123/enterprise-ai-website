import { getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import type { Locale } from "@/types/common";
import { getAboutData } from "@/lib/about";
import SectionHeader from "@/components/sections/SectionHeader";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about.meta" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: `/${locale}/about`,
      languages: { zh: "/zh/about", en: "/en/about" },
    },
  };
}

export default async function AboutPage({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });

  const about = getAboutData();
  const loc = locale as Locale;

  return (
    <div className="py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader title={t("title")} />

        {/* 使命愿景 */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-8 bg-blue-500/10 border border-blue-500/20 rounded-2xl">
            <h2 className="text-lg font-semibold text-blue-400 mb-3">
              {t("mission")}
            </h2>
            <p className="text-slate-400 leading-relaxed">
              {about.mission[loc]}
            </p>
          </div>
          <div className="p-8 bg-white/[0.03] border border-white/[0.08] rounded-2xl">
            <h2 className="text-lg font-semibold text-slate-200 mb-3">
              {t("vision")}
            </h2>
            <p className="text-slate-400 leading-relaxed">
              {about.vision[loc]}
            </p>
          </div>
        </div>

        {/* 发展历程 */}
        <section className="mt-20">
          <h2 className="text-2xl font-bold text-slate-100 mb-10">
            {t("milestones")}
          </h2>
          <div className="relative">
            <div className="absolute left-4 top-0 bottom-0 w-px bg-white/[0.1]" />
            <div className="flex flex-col gap-8">
              {about.milestones.map((m) => (
                <div key={m.year} className="relative pl-12">
                  <div className="absolute left-0 top-1 w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold">
                    {m.year.slice(-2)}
                  </div>
                  <div className="text-sm font-semibold text-blue-400 mb-1">
                    {m.year}
                  </div>
                  <div className="text-slate-400">{m.event[loc]}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 核心团队 */}
        <section className="mt-20">
          <h2 className="text-2xl font-bold text-slate-100 mb-10">
            {t("team")}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {about.team.map((member) => (
              <div
                key={member.name}
                className="text-center p-6 bg-white/[0.03] rounded-2xl border border-white/[0.08]"
              >
                <div className="w-16 h-16 rounded-full bg-white/[0.08] mx-auto mb-4 flex items-center justify-center text-2xl">
                  👤
                </div>
                <div className="font-semibold text-slate-200">
                  {member.name}
                </div>
                <div className="text-sm text-blue-400 mt-1">
                  {member.role[loc]}
                </div>
                <div className="text-sm text-slate-500 mt-2 leading-relaxed">
                  {member.bio[loc]}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
