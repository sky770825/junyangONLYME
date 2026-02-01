import { Link } from 'react-router-dom';
import { Clock, Calendar, Bookmark } from 'lucide-react';
import { useSavedArticles } from '@/hooks/useSavedArticles';
import { cn } from '@/lib/utils';

interface ArticleCardProps {
  article: {
    id: string;
    slug: string;
    title: string;
    excerpt?: string;
    category?: string;
    cover_image_url?: string;
    thumbnail?: string;
    published_at?: string;
    date?: string;
    read_time?: number;
    readTime?: number;
  };
  className?: string;
  style?: React.CSSProperties;
}

export function ArticleCard({ article, className, style }: ArticleCardProps) {
  const { isSaved, toggleSave } = useSavedArticles();
  const saved = isSaved(article.id);

  return (
    <div className={cn('group glass-card overflow-hidden card-hover transition-all duration-700 relative', className)} style={style}>
      <Link to={`/articles/${article.slug}`} className="block">
        {/* Image */}
        <div className="relative aspect-[16/10] overflow-hidden">
          <img
            src={article.cover_image_url || article.thumbnail || '/placeholder.svg'}
            alt={article.title}
            className="w-full h-full object-cover card-image transition-transform duration-500"
          />
          <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-primary/90 text-primary-foreground text-xs font-medium">
            {article.category}
          </div>
        </div>

        {/* Content */}
        <div className="p-5">
          <h3 className="font-bold text-foreground mb-3 line-clamp-2 group-hover:text-primary transition-colors">
            {article.title}
          </h3>
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
            {article.excerpt}
          </p>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {article.published_at?.slice(0, 10) || article.date || ''}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {(article.read_time ?? article.readTime ?? 0)} 分鐘
            </span>
          </div>
        </div>
      </Link>

      {/* 存檔按鈕 */}
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleSave(article.id);
        }}
        className={cn(
          'absolute top-3 right-3 w-10 h-10 rounded-lg flex items-center justify-center transition-all',
          saved
            ? 'bg-primary text-primary-foreground'
            : 'bg-black/50 text-white hover:bg-black/70'
        )}
        title={saved ? '已存檔，點擊取消' : '存檔'}
        aria-label={saved ? '取消存檔' : '存檔'}
      >
        <Bookmark className={cn('w-5 h-5', saved && 'fill-current')} />
      </button>
    </div>
  );
}
