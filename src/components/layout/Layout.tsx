import { ReactNode } from 'react';
import HeaderNav from './HeaderNav';
import Footer from './Footer';
import FloatingActions from './FloatingActions';
import MobileBottomBar from './MobileBottomBar';

interface LayoutProps {
  children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  return (
    <div className="min-h-screen bg-background flex flex-col overflow-x-hidden">
      <HeaderNav />
      <main className="flex-1 pb-20 lg:pb-0 min-w-0 overflow-x-hidden">
        {children}
      </main>
      <Footer />
      <FloatingActions />
      <MobileBottomBar />
    </div>
  );
};

export default Layout;
