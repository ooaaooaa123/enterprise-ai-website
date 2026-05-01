import { Link } from "@/lib/i18n/navigation";
import { FadeInStagger, FadeInItem } from "@/components/ui/FadeIn";
import type { SolutionMeta } from "@/types/solution";
import type { Locale } from "@/types/common";

interface SolutionCardGridProps {
  solutions: SolutionMeta[];
  locale: Locale;
  learnMoreLabel: string;
}

export default function SolutionCardGrid({
  solutions,
  locale,
  learnMoreLabel,
}: SolutionCardGridProps) {
  return (
    <FadeInStagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {solutions.map((solution) => (
        <FadeInItem key={solution.slug}>
          <Link
            href={`/solutions/${solution.slug}`}
            className="group flex flex-col h-full p-6 bg-white/[0.03] rounded-2xl border border-white/[0.08] hover:border-blue-500/40 hover:bg-white/[0.05] transition-all duration-300 hover:shadow-[0_0_30px_rgba(59,130,246,0.1)]"
          >
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-4">
              <span className="text-xl">
                {solution.industry === "manufacturing"
                  ? "🏭"
                  : solution.industry === "finance"
                    ? "🏦"
                    : "🛍️"}
              </span>
            </div>
            <h3 className="text-lg font-semibold text-white group-hover:text-blue-400 transition-colors">
              {solution.title[locale]}
            </h3>
            <p className="mt-2 text-sm text-slate-400 leading-relaxed flex-1">
              {solution.description[locale]}
            </p>
            <span className="mt-4 text-sm font-medium text-blue-400 group-hover:underline">
              {learnMoreLabel} →
            </span>
          </Link>
        </FadeInItem>
      ))}
    </FadeInStagger>
  );
}
