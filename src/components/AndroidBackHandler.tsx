import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

/**
 * 接管 Android 实体返回键：
 * 1) 有弹层打开时先关弹层；
 * 2) 不在首页时回退到上一页；
 * 3) 在首页时连按两次才退出，避免误触直接退出。
 */
export function AndroidBackHandler() {
  const navigate = useNavigate();
  const location = useLocation();
  const locRef = useRef(location);
  locRef.current = location;
  const lastBackAt = useRef(0);

  useEffect(() => {
    let remove: (() => void) | undefined;
    let disposed = false;

    const closeOpenLayer = () => {
      const layer = document.querySelector(
        '[data-state="open"][role="dialog"], [data-state="open"][role="alertdialog"], [data-vaul-drawer][data-state="open"]',
      );
      if (!layer) return false;
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      return true;
    };

    (async () => {
      try {
        const { App } = await import('@capacitor/app');
        const handle = await App.addListener('backButton', () => {
          if (disposed) return;
          if (closeOpenLayer()) return;

          const path = locRef.current.pathname;
          if (path && path !== '/') {
            navigate(-1);
            return;
          }

          // 首页：连按两次才退出，避免误触
          const now = Date.now();
          if (now - lastBackAt.current < 2000) {
            App.exitApp();
          } else {
            lastBackAt.current = now;
            toast('再按一次返回键退出');
          }
        });
        remove = () => {
          handle.remove();
        };
      } catch {
        // 浏览器环境没有 App 插件，忽略
      }
    })();

    return () => {
      disposed = true;
      remove?.();
    };
  }, [navigate]);

  return null;
}
