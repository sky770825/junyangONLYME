import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { adminApi } from '@/lib/api';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  FileText, 
  Image, 
  Calendar, 
  TrendingUp, 
  Plus,
  ArrowRight,
  Clock,
  Eye
} from 'lucide-react';
import { format } from 'date-fns';
import { zhTW } from 'date-fns/locale';

interface DashboardStats {
  articlesCount: number;
  mediaCount: number;
  bookingsCount: number;
  recentArticles: any[];
  recentBookings: any[];
}

const AdminDashboard = () => {
  const [stats, setStats] = useState<DashboardStats>({
    articlesCount: 0,
    mediaCount: 0,
    bookingsCount: 0,
    recentArticles: [],
    recentBookings: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [articles, mediaList, bookingsRes, recentArticlesRes, recentBookingsRes] = await Promise.all([
          adminApi.getArticles(),
          adminApi.getMedia(),
          supabase.from('bookings').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
          adminApi.getArticles().then((list) => list.slice(0, 5)),
          supabase.from('bookings').select('*').order('created_at', { ascending: false }).limit(5),
        ]);

        setStats({
          articlesCount: articles.length,
          mediaCount: mediaList.length,
          bookingsCount: bookingsRes.count ?? 0,
          recentArticles: recentArticlesRes ?? [],
          recentBookings: recentBookingsRes.data ?? [],
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    { 
      title: '文章數量', 
      value: stats.articlesCount, 
      icon: FileText, 
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
      href: '/admin/articles' 
    },
    { 
      title: '媒體檔案', 
      value: stats.mediaCount, 
      icon: Image, 
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10',
      href: '/admin/media' 
    },
    { 
      title: '待處理預約', 
      value: stats.bookingsCount, 
      icon: Calendar, 
      color: 'text-amber-500',
      bgColor: 'bg-amber-500/10',
      href: '/admin/bookings' 
    },
  ];

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      draft: 'bg-muted text-muted-foreground',
      scheduled: 'bg-blue-500/10 text-blue-500',
      published: 'bg-green-500/10 text-green-500',
      pending: 'bg-amber-500/10 text-amber-500',
      confirmed: 'bg-green-500/10 text-green-500',
      cancelled: 'bg-destructive/10 text-destructive',
    };
    const labels: Record<string, string> = {
      draft: '草稿',
      scheduled: '排程中',
      published: '已發布',
      pending: '待確認',
      confirmed: '已確認',
      cancelled: '已取消',
    };
    return <Badge className={styles[status] || 'bg-muted'}>{labels[status] || status}</Badge>;
  };

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">儀表板</h1>
            <p className="text-muted-foreground">歡迎回來！這裡是您的網站概況。</p>
          </div>
          <div className="flex gap-2">
            <Button asChild>
              <Link to="/admin/articles/new">
                <Plus className="w-4 h-4 mr-2" />
                新增文章
              </Link>
            </Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-3">
          {statCards.map((stat) => (
            <Link key={stat.title} to={stat.href}>
              <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">{stat.title}</p>
                      <p className="text-3xl font-bold mt-1">{loading ? '—' : stat.value}</p>
                    </div>
                    <div className={`p-3 rounded-xl ${stat.bgColor}`}>
                      <stat.icon className={`w-6 h-6 ${stat.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Recent Content */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Recent Articles */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg">最近文章</CardTitle>
                <CardDescription>最新的5篇文章</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/admin/articles">
                  查看全部 <ArrowRight className="w-4 h-4 ml-1" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-16 bg-muted animate-pulse rounded-lg" />
                  ))}
                </div>
              ) : stats.recentArticles.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>尚無文章</p>
                  <Button variant="link" asChild className="mt-2">
                    <Link to="/admin/articles/new">新增第一篇文章</Link>
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {stats.recentArticles.map((article) => (
                    <Link 
                      key={article.id} 
                      to={`/admin/articles/${article.id}`}
                      className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{article.title}</p>
                        <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          {format(new Date(article.created_at), 'MM/dd HH:mm', { locale: zhTW })}
                        </div>
                      </div>
                      {getStatusBadge(article.status)}
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Bookings */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg">最近預約</CardTitle>
                <CardDescription>最新的5筆預約</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/admin/bookings">
                  查看全部 <ArrowRight className="w-4 h-4 ml-1" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-16 bg-muted animate-pulse rounded-lg" />
                  ))}
                </div>
              ) : stats.recentBookings.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Calendar className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>尚無預約</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {stats.recentBookings.map((booking) => (
                    <Link 
                      key={booking.id} 
                      to={`/admin/bookings`}
                      className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-medium">{booking.resource_key}</p>
                        <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          {format(new Date(booking.booking_date), 'MM/dd', { locale: zhTW })} {booking.start_time}
                        </div>
                      </div>
                      {getStatusBadge(booking.status)}
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">快速操作</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
                <Link to="/admin/articles/new">
                  <FileText className="w-5 h-5" />
                  <span>新增文章</span>
                </Link>
              </Button>
              <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
                <Link to="/admin/media">
                  <Image className="w-5 h-5" />
                  <span>上傳媒體</span>
                </Link>
              </Button>
              <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
                <Link to="/admin/site">
                  <TrendingUp className="w-5 h-5" />
                  <span>編輯站台</span>
                </Link>
              </Button>
              <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
                <Link to="/" target="_blank">
                  <Eye className="w-5 h-5" />
                  <span>預覽網站</span>
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
