import { forwardRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Calculator, MessageCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

const MobileBottomBar = forwardRef<HTMLDivElement>((_, ref) => {
  const location = useLocation();

  const actions = [
    { id: 'home', icon: Home, label: '首頁', href: '/' },
    { id: 'valuation', icon: Calculator, label: '免費估價', href: '/contact#valuation' },
    { id: 'line', icon: MessageCircle, label: 'LINE', href: 'https://lin.ee/gINspHT', external: true },
  ];

  return (
    <div ref={ref} className="lg:hidden fixed bottom-0 left-0 right-0 z-50 glass border-t border-white/10">
      <div className="flex items-center justify-around py-2 safe-area-inset-bottom">
        {actions.map((action) => {
          const isActive = location.pathname === action.href;
          const content = (
            <>
              <action.icon className={cn('w-6 h-6 transition-colors', isActive ? 'text-primary' : 'text-foreground/70')} />
              <span className={cn('text-xs mt-1 transition-colors', isActive ? 'text-primary' : 'text-foreground/70')}>{action.label}</span>
            </>
          );

          if (action.external) {
            return (
              <a key={action.id} href={action.href} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center justify-center flex-1 py-2 hover:bg-white/5 transition-colors">
                {content}
              </a>
            );
          }

          return (
            <Link key={action.id} to={action.href} className="flex flex-col items-center justify-center flex-1 py-2 hover:bg-white/5 transition-colors">
              {content}
            </Link>
          );
        })}
      </div>
    </div>
  );
});

MobileBottomBar.displayName = 'MobileBottomBar';

export default MobileBottomBar;
