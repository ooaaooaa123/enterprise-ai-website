import type { Stat } from "@/types/about";
import type { Locale } from "@/types/common";
import { FadeIn, FadeInStagger, FadeInItem } from "@/components/ui/FadeIn";
import CountUp from "@/components/ui/CountUp";

interface StatsSectionProps {
  stats: Stat[];
  locale: Locale;
  title: string;
}

export default function StatsSection({
  stats,
  locale,
  title,
}: StatsSectionProps) {
  return (
    <section className="bg-[#050505] border-y border-white/[0.06] py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <h2 className="text-white text-2xl font-bold text-center mb-12">
            {title}
          </h2>
        </FadeIn>
        <FadeInStagger className="grid grid-cols-2 md:grid-cols-4 divide-x divide-white/[0.06]">
          {stats.map((stat) => (
            <FadeInItem key={stat.value} className="text-center px-8">
              <div className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                <CountUp value={stat.value} />
              </div>
              <div className="mt-2 text-sm text-slate-500">
                {stat.label[locale]}
              </div>
            </FadeInItem>
          ))}
        </FadeInStagger>
      </div>
    </section>
  );
}
