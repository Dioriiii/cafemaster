import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabase';
import { Lock, Coffee } from 'lucide-react';

const Login: React.FC = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            setError('로그인에 실패했습니다. 이메일과 비밀번호를 확인해주세요.');
            setLoading(false);
        } else {
            navigate('/admin');
        }
    };

    return (
        <div className="flex flex-col items-center justify-center py-20">
            <div className="w-full max-w-md bg-white p-8 rounded-3xl border border-stone-200 shadow-sm">
                <div className="flex flex-col items-center mb-8">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-900 text-white mb-4">
                        <Lock size={24} />
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight text-center">관리자 로그인</h1>
                    <p className="text-stone-500 mt-2 text-sm text-center">레시피 관리를 위해 로그인해주세요.</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-4">
                    {error && (
                        <div className="p-3 text-sm text-red-600 bg-red-50 rounded-xl border border-red-100">
                            {error}
                        </div>
                    )}
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold text-stone-400 uppercase tracking-wider ml-1">이메일</label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm focus:border-stone-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-stone-900 transition-colors"
                            placeholder="admin@example.com"
                        />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold text-stone-400 uppercase tracking-wider ml-1">비밀번호</label>
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm focus:border-stone-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-stone-900 transition-colors"
                            placeholder="••••••••"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-xl bg-stone-900 px-4 py-3 font-bold text-white shadow-md hover:bg-stone-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-4"
                    >
                        {loading ? '로그인 중...' : '로그인'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;
