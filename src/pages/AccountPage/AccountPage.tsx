import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, UserRound, LogOut, ShieldCheck } from 'lucide-react';
import { getCurrentUser, loginAccount, logoutAccount, registerAccount } from '@/data/accountStore';
import { toast } from 'sonner';

export default function AccountPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => getCurrentUser());
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [pwd, setPwd] = useState('');

  const submit = () => {
    const r = mode === 'register' ? registerAccount(name, phone, pwd) : loginAccount(phone, pwd);
    if (!r.ok) {
      toast.error(r.msg);
      return;
    }
    toast.success(r.msg);
    setUser(getCurrentUser());
    setPwd('');
  };

  const out = () => {
    logoutAccount();
    setUser(null);
    toast.success('已退出，回到未登录进度（游客数据仍在本机）');
  };

  return (
    <div className="min-h-screen">
      <div className="sticky top-0 z-10 bg-card border-b border-border">
        <div className="flex items-center px-4 h-14">
          <button onClick={() => navigate('/profile', { replace: true })} className="p-2 -ml-2 rounded-lg hover-elevate">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-semibold text-base flex-1 text-center">账号</h1>
          <div className="w-9" />
        </div>
      </div>

      <div className="px-4 py-5 space-y-4">
        {user ? (
          <div className="bg-card rounded-2xl border border-border p-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-primary/15 text-primary flex items-center justify-center">
                <UserRound className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-foreground">{user.name}</p>
                <p className="text-xs text-muted-foreground">{user.phone} · 本机账号</p>
              </div>
              <button
                onClick={out}
                className="flex items-center gap-1 text-xs text-destructive px-3 py-1.5 bg-destructive/10 rounded-lg"
              >
                <LogOut className="w-3.5 h-3.5" /> 退出
              </button>
            </div>
            <p className="text-xs text-muted-foreground mt-4 leading-relaxed">
              进度已绑定这个账号。同一台设备切换账号各自独立；换手机不迁移（本机账号不联网）。
          </p>
          </div>
        ) : (
          <>
            <div className="bg-card rounded-2xl border border-border p-5 space-y-3">
              <div className="flex bg-muted rounded-xl p-1">
                {(['login', 'register'] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMode(m)}
                    className={`flex-1 py-2 text-sm rounded-lg font-medium ${
                      mode === m ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'
                    }`}
                  >
                    {m === 'login' ? '登录' : '注册'}
                  </button>
                ))}
              </div>
              {mode === 'register' && (
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="昵称"
                  className="w-full px-3 py-2.5 bg-muted rounded-xl text-sm outline-none"
                />
              )}
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="手机号（11 位）"
                inputMode="numeric"
                className="w-full px-3 py-2.5 bg-muted rounded-xl text-sm outline-none"
              />
              <input
                value={pwd}
                onChange={(e) => setPwd(e.target.value)}
                placeholder="密码（至少 6 位）"
                type="password"
                className="w-full px-3 py-2.5 bg-muted rounded-xl text-sm outline-none"
              />
              <button
                onClick={submit}
                className="w-full py-3 rounded-xl bg-primary text-white font-semibold text-sm"
              >
                {mode === 'login' ? '登录' : '注册并登录'}
              </button>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                未登录也照常记进度，存在这台设备的「游客」里；注册或登录时自动把游客进度并入账号，不会丢。
              </p>
            </div>

            <div className="bg-card rounded-2xl border border-border p-4">
              <div className="flex items-center gap-2 mb-2">
                <ShieldCheck className="w-4 h-4 text-muted-foreground" />
                <p className="text-sm font-medium">关于第三方登录</p>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                QQ / 微信 / 手机验证码登录要服务端授权和短信通道，单机 App 接不了。这版是本机账号：一台设备一套进度，多人共用时各登各的，互不影响。
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
