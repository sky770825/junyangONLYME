import { useState } from 'react';
import Layout from '@/components/layout/Layout';
import { Search } from 'lucide-react';
import { useArticles, articleCategories } from '@/hooks/useJunyangData';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';
import { ArticleCard } from '@/components/ArticleCard';
import { cn } from '@/lib/utils';

const ArticlesPage = () => {
  const { ref, isVisible } = useScrollAnimation();
  const { data: articles = [], isLoading } = useArticles();
  const [activeCategory, setActiveCategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredArticles = (isLoading ? [] : articles).filter(article => {
    if (activeCategory && article.category !== activeCategory) return false;
    if (searchQuery && !article.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  return (
    <Layout>
      {/* Hero */}
      <section className="pt-32 pb-16 bg-gradient-to-b from-card to-background">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            <span className="text-gradient">房產知識</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            稅務、政策、市場分析，讓你買賣不踩雷
          </p>
        </div>
      </section>

      {/* Articles */}
      <section ref={ref} className="py-12 bg-background">
        <div className="container mx-auto px-4">
          {/* Search */}
          <div className="relative max-w-md mx-auto mb-8">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜尋文章..."
              className="w-full pl-12 pr-4 py-3 rounded-xl bg-secondary border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap gap-2 mb-10 justify-center">
            <button
              onClick={() => setActiveCategory('')}
              className={cn(
                'px-4 py-2 rounded-full text-sm font-medium transition-all duration-300',
                activeCategory === ''
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
              )}
            >
              全部
            </button>
            {articleCategories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={cn(
                  'px-4 py-2 rounded-full text-sm font-medium transition-all duration-300',
                  activeCategory === category
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                )}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Results */}
          <p className="text-muted-foreground mb-6 text-center">
            共 {filteredArticles.length} 篇文章
          </p>

          {/* Articles Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredArticles.map((article, index) => (
              <ArticleCard
                key={article.id}
                article={article}
                className={cn(
                  isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                )}
                style={{ transitionDelay: `${index * 0.05}s` }}
              />
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default ArticlesPage;
