import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { Locale } from "@/types/common";
import {
  getAllBlogSlugs,
  getBlogPostBySlug,
  getAllBlogPostMetas,
} from "@/lib/blog";
import { routing } from "@/lib/i18n/routing";
import { compileMdxContent } from "@/lib/mdx";
import Badge from "@/components/ui/Badge";
import { Link } from "@/lib/i18n/navigation";

export const revalidate = 3600;

interface PageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export function generateStaticParams() {
  const slugs = getAllBlogSlugs();
  return routing.locales.flatMap((locale) =>
    slugs.map((slug) => ({ locale, slug })),
  );
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) return { title: "Not Found" };
  const loc = locale as Locale;
  return {
    title: post.title[loc],
    description: post.description[loc],
    openGraph: {
      title: post.title[loc],
      description: post.description[loc],
      url: `/${locale}/blog/${slug}`,
      type: "article",
      publishedTime: post.publishedAt,
    },
    alternates: {
      canonical: `/${locale}/blog/${slug}`,
      languages: { zh: `/zh/blog/${slug}`, en: `/en/blog/${slug}` },
    },
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { locale, slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) notFound();

  const t = await getTranslations({ locale, namespace: "blog" });
  const common = await getTranslations({ locale, namespace: "common" });

  const loc = locale as Locale;
  const content = await compileMdxContent(post.content);

  const allPosts = getAllBlogPostMetas();
  const related = allPosts
    .filter((p) => p.slug !== slug && p.category === post.category)
    .slice(0, 3);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title[loc],
    description: post.description[loc],
    datePublished: post.publishedAt,
    author: { "@type": "Person", name: post.author },
    publisher: { "@type": "Organization", name: "TechCo" },
  };

  return (
    <div className="py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          href="/blog"
          className="inline-flex items-center text-sm text-blue-400 hover:text-blue-300 mb-8"
          prefetch={false}
        >
          ← {common("backToList")}
        </Link>

        <div className="flex items-center gap-2 mb-4">
          <Badge variant="outline">{post.category}</Badge>
          {post.featured && <Badge>{t("featured")}</Badge>}
        </div>

        <h1 className="text-4xl font-bold text-white leading-tight mb-4">
          {post.title[loc]}
        </h1>

        <div className="flex items-center gap-4 text-sm text-slate-500 mb-12 pb-8 border-b border-white/[0.08]">
          <span>{post.author}</span>
          <span>·</span>
          <span>
            {t("publishedAt")} {post.publishedAt}
          </span>
          <span>·</span>
          <span>{t("readingTime", { minutes: post.readingTime })}</span>
        </div>

        <div className="prose max-w-none mb-16">{content}</div>

        {related.length > 0 && (
          <section className="border-t border-white/[0.08] pt-12">
            <h2 className="text-xl font-bold text-slate-100 mb-6">
              {t("relatedPosts")}
            </h2>
            <div className="flex flex-col gap-4">
              {related.map((p) => (
                <Link
                  key={p.slug}
                  href={`/blog/${p.slug}`}
                  prefetch={false}
                  className="group flex justify-between items-center p-4 rounded-xl border border-white/[0.08] hover:border-blue-500/40 hover:bg-white/[0.05] transition-all"
                >
                  <span className="font-medium text-slate-200 group-hover:text-blue-400 transition-colors">
                    {p.title[loc]}
                  </span>
                  <span className="text-sm text-slate-500">
                    {p.publishedAt}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
