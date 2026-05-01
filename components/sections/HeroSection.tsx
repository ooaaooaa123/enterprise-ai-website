import { Link } from "@/lib/i18n/navigation";
import { FadeInHero } from "@/components/ui/FadeIn";

interface HeroSectionProps {
  title: string;
  subtitle: string;
  primaryCta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
}

export default function HeroSection({
  title,
  subtitle,
  primaryCta,
  secondaryCta,
}: HeroSectionProps) {
  return (
    <section className="relative bg-[#0a0a0a] text-white py-32 lg:py-44 overflow-hidden">
      {/* 背景装饰（无动效，纯视觉） */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-blue-600/20 blur-[120px]" />
        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-cyan-600/10 blur-[120px]" />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* 标签 delay=0 */}
        <FadeInHero delay={0}>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-blue-500/30 bg-blue-500/10 text-blue-400 text-sm font-medium mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
            企业数字化转型技术伙伴
          </div>
        </FadeInHero>

        {/* 标题 delay=0.12 */}
        <FadeInHero delay={0.12}>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.1]">
            <span className="bg-gradient-to-r from-white via-white to-slate-400 bg-clip-text text-transparent">
              {title}
            </span>
          </h1>
        </FadeInHero>

        {/* 副标题 delay=0.24 */}
        <FadeInHero delay={0.24}>
          <p className="mt-6 text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
            {subtitle}
          </p>
        </FadeInHero>

        {/* 按钮组 delay=0.36 */}
        <FadeInHero delay={0.36}>
          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href={primaryCta.href}
              className="px-8 py-3.5 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-500 transition-all text-base shadow-[0_0_30px_rgba(59,130,246,0.4)] hover:shadow-[0_0_40px_rgba(59,130,246,0.6)]"
            >
              {primaryCta.label}
            </Link>
            {secondaryCta && (
              <Link
                href={secondaryCta.href}
                className="px-8 py-3.5 rounded-lg border border-white/[0.12] text-slate-300 font-semibold hover:bg-white/[0.06] hover:border-white/20 transition-all text-base"
              >
                {secondaryCta.label}
              </Link>
            )}
          </div>
        </FadeInHero>
      </div>
    </section>
  );
}
