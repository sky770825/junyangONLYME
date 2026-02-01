import { useParams, Link } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import { ArrowLeft, Clock, Calendar, MessageCircle, Share2, Bookmark } from 'lucide-react';
import { useArticle } from '@/hooks/useJunyangData';
import { useSavedArticles } from '@/hooks/useSavedArticles';
import { cn } from '@/lib/utils';

const ArticleDetail = () => {
  const { slug } = useParams();
  const { data: article, isLoading } = useArticle(slug);
  const { isSaved, toggleSave } = useSavedArticles();

  if (isLoading) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center text-muted-foreground">載入中...</div>
        </div>
      </Layout>
    );
  }
  if (!article) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">找不到此文章</h1>
            <Link to="/articles" className="text-primary hover:underline">
              返回文章列表
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Back Link */}
      <div className="pt-24 pb-4 bg-background">
        <div className="container mx-auto px-4">
          <Link 
            to="/articles" 
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            返回文章列表
          </Link>
        </div>
      </div>

      {/* Article Content */}
      <article className="py-8 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            {/* Header */}
            <header className="mb-8">
              <span className="inline-flex px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
                {article.category}
              </span>
              <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                {article.title}
              </h1>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {article.published_at?.slice(0, 10) || article.date || ''}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {(article.read_time ?? article.readTime ?? 0)} 分鐘閱讀
                  </span>
                </div>
                {/* 存檔按鈕 */}
                <button
                  type="button"
                  onClick={() => toggleSave(article.id)}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all',
                    isSaved(article.id)
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                  )}
                >
                  <Bookmark className={cn('w-4 h-4', isSaved(article.id) && 'fill-current')} />
                  {isSaved(article.id) ? '已存檔' : '存檔'}
                </button>
              </div>
            </header>

            {/* Featured Image */}
            <div className="aspect-[16/9] rounded-2xl overflow-hidden mb-8">
              <img
                src={article.cover_image_url || article.thumbnail || '/placeholder.svg'}
                alt={article.title}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Content */}
            <div className="prose prose-invert max-w-none">
              <p className="text-lg text-foreground leading-relaxed mb-6">
                {article.excerpt}
              </p>
              <div className="text-muted-foreground leading-relaxed prose prose-invert max-w-none [&_h2]:text-foreground [&_h3]:text-foreground [&_p]:mb-4 [&_ul]:mb-4 [&_ol]:mb-4 [&_img]:rounded-lg [&_img]:max-w-full [&_.embed-video]:my-6 [&_.embed-video-iframe]:w-full [&_.embed-video-iframe]:aspect-video [&_.embed-video-iframe]:rounded-lg">
                {article.content ? (
                  <div dangerouslySetInnerHTML={{ __html: article.content }} />
                ) : (
                  <p>更多詳細內容會根據實際文章資料顯示在這裡。如果你有任何問題，歡迎隨時聯繫我們諮詢。</p>
                )}
              </div>
            </div>

            {/* CTA */}
            <div className="glass-card p-8 mt-12 text-center">
              <h3 className="text-xl font-bold text-foreground mb-4">
                有相關問題想諮詢？
              </h3>
              <p className="text-muted-foreground mb-6">
                無論是稅務、貸款還是買賣問題，歡迎隨時聯繫我們
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <a
                  href="https://lin.ee/gINspHT"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-5 h-5" />
                  LINE 諮詢
                </a>
                <button className="btn-secondary flex items-center justify-center gap-2">
                  <Share2 className="w-5 h-5" />
                  分享文章
                </button>
              </div>
            </div>
          </div>
        </div>
      </article>
    </Layout>
  );
};

export default ArticleDetail;
