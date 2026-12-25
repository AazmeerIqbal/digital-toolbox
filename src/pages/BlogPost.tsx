import { useParams } from "react-router-dom";
import { Link } from "react-router-dom";
import { getBlogBySlug } from "@/data/blogs";
import { SEOHead } from "@/components/SEOHead";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { siteConfig, type SEOConfig } from "@/lib/seo-config";
import { Calendar, Clock, User, ArrowLeft } from "lucide-react";
import NotFound from "./NotFound";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { formatBlogDate } from "@/lib/blog-date";
import { articlesForArticle, toolsForArticle } from "@/data/related";
import { RelatedArticles } from "@/components/RelatedArticles";

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const blog = slug ? getBlogBySlug(slug) : undefined;

  if (!blog) {
    return <NotFound />;
  }

  // Built from the article itself so title, dates and canonical cannot drift
  // from what is on the page or in the prerendered HTML.
  const url = `${siteConfig.url}/blog/${blog.slug}`;
  const seoConfig: SEOConfig = {
    title: `${blog.title} | Toolzaply Blog`,
    description: blog.description,
    keywords: blog.keywords,
    canonical: url,
    structuredData: {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: blog.title,
      description: blog.description,
      datePublished: blog.date,
      dateModified: blog.updated ?? blog.date,
      author: { "@type": "Organization", name: blog.author, url: siteConfig.company.url },
      publisher: { "@type": "Organization", name: "Toolzaply", url: siteConfig.url },
      mainEntityOfPage: url,
    },
  };

  const relatedTools = toolsForArticle(blog.slug);

  return (
    <>
      <SEOHead config={seoConfig} />
      <div className="min-h-screen bg-gradient-subtle flex flex-col">
        <Header />
        
        <article className="container mx-auto px-4 py-12 max-w-4xl">
          {/* Blog Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-8"
          >
            <div className="flex items-center gap-4 mb-4 flex-wrap">
              <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium">
                {blog.category}
              </span>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span>
                    {formatBlogDate(blog.date)}
                    {blog.updated && ` (updated ${formatBlogDate(blog.updated)})`}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  <span>{blog.readTime}</span>
                </div>
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  <Link to="/about" className="hover:text-primary hover:underline">
                    {blog.author}
                  </Link>
                </div>
              </div>
            </div>
            
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 leading-tight">
              {blog.title}
            </h1>
            
            <p className="text-xl text-muted-foreground leading-relaxed">
              {blog.description}
            </p>
          </motion.div>

          {/* Blog Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="prose prose-lg prose-slate dark:prose-invert max-w-none
              prose-headings:font-bold prose-headings:text-foreground
              prose-p:text-muted-foreground prose-p:leading-relaxed
              prose-a:text-primary prose-a:no-underline hover:prose-a:underline
              prose-strong:text-foreground prose-strong:font-semibold
              prose-ul:text-muted-foreground prose-ol:text-muted-foreground
              prose-li:text-muted-foreground
              prose-code:text-primary prose-code:bg-muted prose-code:px-1 prose-code:py-0.5 prose-code:rounded
              prose-pre:bg-muted prose-pre:border prose-pre:border-border
              prose-blockquote:border-l-primary prose-blockquote:border-l-4
              prose-blockquote:pl-4 prose-blockquote:italic
              prose-img:rounded-lg prose-img:shadow-md
              prose-h2:text-3xl prose-h2:mt-8 prose-h2:mb-4
              prose-h3:text-2xl prose-h3:mt-6 prose-h3:mb-3
              prose-h4:text-xl prose-h4:mt-4 prose-h4:mb-2"
          >
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{blog.content}</ReactMarkdown>
          </motion.div>

          {relatedTools.length > 0 && (
            <section className="mt-12">
              <h2 className="text-2xl font-bold text-foreground mb-4">Try the Tools</h2>
              <ul className="space-y-4">
                {relatedTools.map((tool) => (
                  <li key={tool.id}>
                    <Link to={tool.route} className="font-medium text-primary hover:underline">
                      {tool.title}
                    </Link>
                    <p className="text-sm text-muted-foreground mt-1">{tool.description}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <RelatedArticles title="Read Next" articles={articlesForArticle(blog.slug)} />

          {/* Back to Blogs Link */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-12 pt-8 border-t border-border"
          >
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 text-primary hover:underline font-medium"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to all articles
            </Link>
          </motion.div>
        </article>
        <Footer />
      </div>
    </>
  );
};

export default BlogPost;

