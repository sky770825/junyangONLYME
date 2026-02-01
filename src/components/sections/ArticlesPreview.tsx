import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';
import { useArticles, articleCategories } from '@/hooks/useJunyangData';
import { ArticleCard } from '@/components/ArticleCard';
import { cn } from '@/lib/utils';

const ArticlesPreview = () => {
  const { ref, isVisible } = useScrollAnimation();
  const { data: articles = [], isLoading } = useArticles();
  const featuredArticles = (isLoading ? [] : articles).slice(0, 6);

  return (
    <section ref={ref} className="py-20 bg-card/50">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className={cn(
          'flex flex-col md:flex-row md:items-end justify-between mb-8 transition-all duration-700',
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        )}>
          <div>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              <span className="text-gradient">房產知識</span>
            </h2>
            <p className="text-muted-foreground">
              稅務、政策、市場分析，讓你買賣不踩雷
            </p>
          </div>
          <Link 
            to="/articles" 
            className="mt-4 md:mt-0 flex items-center text-primary hover:underline"
          >
            查看全部文章
            <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </div>

        {/* Category Tags */}
        <div className={cn(
          'flex flex-wrap gap-2 mb-10 transition-all duration-700',
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        )} style={{ transitionDelay: '0.1s' }}>
          {articleCategories.map((category) => (
            <Link
              key={category}
              to={`/articles?category=${category}`}
              className="px-3 py-1.5 text-sm rounded-full bg-secondary text-secondary-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
            >
              {category}
            </Link>
          ))}
        </div>

        {/* Article Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredArticles.map((article, index) => (
            <ArticleCard
              key={article.id}
              article={article}
              className={cn(
                isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
              )}
              style={{ transitionDelay: `${0.15 + index * 0.05}s` }}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default ArticlesPreview;
