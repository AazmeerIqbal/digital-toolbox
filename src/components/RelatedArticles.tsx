import { Link } from "react-router-dom";
import type { Blog } from "@/data/blogs";

interface RelatedArticlesProps {
  title: string;
  articles: Blog[];
}

export function RelatedArticles({ title, articles }: RelatedArticlesProps) {
  if (articles.length === 0) return null;

  return (
    <section className="mt-12 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold text-foreground mb-4">{title}</h2>
      <ul className="space-y-4">
        {articles.map((article) => (
          <li key={article.slug}>
            <Link to={`/blog/${article.slug}`} className="font-medium text-primary hover:underline">
              {article.title}
            </Link>
            <p className="text-sm text-muted-foreground mt-1">{article.excerpt}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
