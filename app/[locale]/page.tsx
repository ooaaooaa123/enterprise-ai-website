import { getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import type { Locale } from "@/types/common";
import { getAllProductMetas } from "@/lib/products";
import { getAllSolutionMetas } from "@/lib/solutions";
import { getRecentBlogPosts } from "@/lib/blog";
import { getAboutData } from "@/lib/about";
import HeroSection from "@/components/sections/HeroSection";
import SectionHeader from "@/components/sections/SectionHeader";
import ProductCardGrid from "@/components/sections/ProductCardGrid";
import SolutionCardGrid from "@/components/sections/SolutionCardGrid";
import BlogCardGrid from "@/components/sections/BlogCardGrid";
import StatsSection from "@/components/sections/StatsSection";
import CtaBanner from "@/components/sections/CtaBanner";
import { FadeIn, FadeInStagger, FadeInItem } from "@/components/ui/FadeIn";
import { Link } from "@/lib/i18n/navigation";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "home.meta" });
  return {
    title: t("title"),
    description: t("description"),
    openGraph: {
      title: t("title"),
      description: t("description"),
      url: `/${locale}`,
    },
    alternates: {
      canonical: `/${locale}`,
      languages: { zh: "/zh", en: "/en" },
    },
  };
}

export default async function HomePage({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "home" });
  const common = await getTranslations({ locale, namespace: "common" });

  const products = getAllProductMetas();
  const solutions = getAllSolutionMetas();
  const posts = getRecentBlogPosts(3);
  const about = getAboutData();

  return (
    <>
      <HeroSection
        title={t("hero.title")}
        subtitle={t("hero.subtitle")}
        primaryCta={{ label: t("hero.primaryCta"), href: "/products" }}
        secondaryCta={{ label: t("hero.secondaryCta"), href: "/contact" }}
      />

      {/* 核心优势 */}
      <section className="py-20 bg-[#0d0d0d]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <SectionHeader title={t("features.title")} />
          </FadeIn>
          <FadeInStagger className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[0, 1, 2, 3].map((i) => (
              <FadeInItem key={i}>
                <div className="h-full p-6 bg-white/[0.03] rounded-2xl border border-white/[0.08] hover:border-white/[0.15] transition-all">
                  <div className="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-4 text-xl">
                    {["🚀", "🏭", "🔒", "⚡"][i]}
                  </div>
                  <h3 className="font-semibold text-white">
                    {t(`features.items.${i}.title`)}
                  </h3>
                  <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                    {t(`features.items.${i}.description`)}
                  </p>
                </div>
              </FadeInItem>
            ))}
          </FadeInStagger>
        </div>
      </section>

      {/* 产品 */}
      <section className="py-20 bg-[#0a0a0a]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn className="flex items-center justify-between mb-12">
            <SectionHeader title={t("products.title")} align="left" />
            <Link
              href="/products"
              className="text-sm font-medium text-blue-400 hover:text-blue-300"
            >
              {common("viewAll")} →
            </Link>
          </FadeIn>
          <ProductCardGrid
            products={products}
            locale={locale as Locale}
            learnMoreLabel={common("learnMore")}
          />
        </div>
      </section>

      {/* 数据亮点 */}
      <StatsSection
        stats={about.stats}
        locale={locale as Locale}
        title={t("stats.title")}
      />

      {/* 解决方案 */}
      <section className="py-20 bg-[#0d0d0d]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn className="flex items-center justify-between mb-12">
            <SectionHeader title={t("solutions.title")} align="left" />
            <Link
              href="/solutions"
              className="text-sm font-medium text-blue-400 hover:text-blue-300"
            >
              {common("viewAll")} →
            </Link>
          </FadeIn>
          <SolutionCardGrid
            solutions={solutions}
            locale={locale as Locale}
            learnMoreLabel={common("learnMore")}
          />
        </div>
      </section>

      {/* 博客 */}
      <section className="py-20 bg-[#0a0a0a]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn className="flex items-center justify-between mb-12">
            <SectionHeader title={t("blog.title")} align="left" />
            <Link
              href="/blog"
              className="text-sm font-medium text-blue-400 hover:text-blue-300"
            >
              {common("viewAll")} →
            </Link>
          </FadeIn>
          <BlogCardGrid
            posts={posts}
            locale={locale as Locale}
            readingTimeLabel={(min) => `${min} min`}
          />
        </div>
      </section>

      {/* CTA */}
      <CtaBanner
        title={t("cta.title")}
        subtitle={t("cta.subtitle")}
        buttonLabel={t("cta.button")}
      />
    </>
  );
}
