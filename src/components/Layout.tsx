import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Coffee, BookOpen, LayoutDashboard, HelpCircle, Settings, LogOut } from 'lucide-react';
import { supabase } from '../services/supabase';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [session, setSession] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => setSession(session));
    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  const navItems = [
    { path: '/', label: '메뉴 리스트', icon: Coffee },
    { path: '/all', label: '전체 목록', icon: LayoutDashboard },
    { path: '/flashcards', label: '플래시카드', icon: BookOpen },
    { path: '/quiz', label: '퀴즈 모드', icon: HelpCircle },
    { path: '/admin', label: '관리', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-stone-50 font-sans text-stone-900">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-stone-200 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-stone-900 text-white">
              <Coffee size={24} />
            </div>
            <span className="text-xl font-bold tracking-tight">레시피 마스터</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${location.pathname === item.path
                  ? 'text-stone-900'
                  : 'text-stone-500 hover:text-stone-900'
                  }`}
              >
                <item.icon size={18} />
                {item.label}
              </Link>
            ))}
            {session && (
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 text-sm font-medium text-stone-500 hover:text-red-600 transition-colors ml-2 cursor-pointer"
              >
                <LogOut size={18} />
                로그아웃
              </button>
            )}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8">
        {children}
      </main>

      {/* Mobile Nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-10 flex border-t border-stone-200 bg-white px-2 py-3 md:hidden">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex flex-1 flex-col items-center gap-1 transition-colors ${location.pathname === item.path
              ? 'text-stone-900'
              : 'text-stone-400 hover:text-stone-900'
              }`}
          >
            <item.icon size={20} />
            <span className="text-[10px] font-medium">{item.label}</span>
          </Link>
        ))}
        {session && (
          <button
            onClick={handleLogout}
            className="flex flex-1 flex-col items-center gap-1 text-stone-400 hover:text-red-600 transition-colors cursor-pointer"
          >
            <LogOut size={20} />
            <span className="text-[10px] font-medium">로그아웃</span>
          </button>
        )}
      </nav>

      {/* Footer padding for mobile nav */}
      <div className="h-20 md:hidden" />
    </div>
  );
};

export default Layout;
