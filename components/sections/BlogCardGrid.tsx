import { Link } from "@/lib/i18n/navigation";
import Badge from "@/components/ui/Badge";
import { FadeInStagger, FadeInItem } from "@/components/ui/FadeIn";
import type { BlogPostMeta } from "@/types/blog";
import type { Locale } from "@/types/common";

interface BlogCardGridProps {
  posts: BlogPostMeta[];
  locale: Locale;
  readingTimeLabel: (min: number) => string;
}

export default function BlogCardGrid({
  posts,
  locale,
  readingTimeLabel,
}: BlogCardGridProps) {
  return (
    <FadeInStagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {posts.map((post) => (
        <FadeInItem key={post.slug}>
          <Link
            href={`/blog/${post.slug}`}
            prefetch={false}
            className="group flex flex-col h-full bg-white/[0.03] rounded-2xl border border-white/[0.08] hover:border-blue-500/40 hover:bg-white/[0.05] transition-all duration-300 hover:shadow-[0_0_30px_rgba(59,130,246,0.1)] overflow-hidden"
          >
            <div className="p-6 flex flex-col flex-1">
              <div className="flex items-center gap-2 mb-3">
                <Badge variant="outline">{post.category}</Badge>
                {post.featured && <Badge>精选</Badge>}
              </div>
              <h3 className="text-base font-semibold text-white group-hover:text-blue-400 transition-colors leading-snug">
                {post.title[locale]}
              </h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed flex-1 line-clamp-3">
                {post.description[locale]}
              </p>
              <div className="mt-4 flex items-center justify-between text-xs text-slate-600">
                <span>{post.author}</span>
                <span>{post.publishedAt}</span>
              </div>
            </div>
          </Link>
        </FadeInItem>
      ))}
    </FadeInStagger>
  );
}
