import { NavLink, useLocation } from 'react-router-dom';
import { BookOpen, Users, User } from 'lucide-react';

const tabs = [
  { path: '/', label: '学习', icon: BookOpen, end: true },
  { path: '/together', label: '一起背', icon: Users, end: false },
  { path: '/profile', label: '我的', icon: User, end: false },
];

export default function BottomNav() {
  const location = useLocation();

  // 学习模式和单词详情全屏时隐藏底部导航
  const hideNav =
    location.pathname.startsWith('/learn/') ||
    location.pathname.startsWith('/word/');

  if (hideNav) return null;

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] bg-card border-t border-border z-50 pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-center h-16">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.path}
              to={tab.path}
              end={tab.end}
              className={({ isActive }) =>
                `flex-1 flex flex-col items-center justify-center gap-0.5 h-full transition-colors ${
                  isActive ? 'text-primary' : 'text-muted-foreground'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{tab.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
