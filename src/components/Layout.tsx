import { Outlet, useLocation } from 'react-router-dom';
import WordStoreProvider from '@/components/WordStoreProvider';
import { ThemeProvider } from '@/components/ThemeProvider';
import BottomNav from '@/components/BottomNav';

export const Layout = () => {
  const location = useLocation();
  const hideNav =
    location.pathname.startsWith('/learn/') ||
    location.pathname.startsWith('/word/');

  return (
    <ThemeProvider>
      <WordStoreProvider>
        <div className="min-h-screen bg-background mx-auto max-w-[480px] relative">
          {/* 页面切换动画改用 CSS keyframes：即使动画被系统暂停，最终帧仍是 opacity:1，避免白屏 */}
          <div key={location.pathname} className={`page-enter ${hideNav ? '' : 'pb-[calc(4rem+env(safe-area-inset-bottom))]'}`}>
            <Outlet />
          </div>
          <BottomNav />
        </div>
      </WordStoreProvider>
    </ThemeProvider>
  );
};
