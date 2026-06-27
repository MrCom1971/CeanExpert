import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Lock, Sparkles, LogIn, ShieldAlert, KeyRound, AlertCircle, CheckCircle2 } from 'lucide-react';
import { auth, googleProvider } from '../firebase';
import { signInWithPopup } from 'firebase/auth';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (type: 'google' | 'password') => void;
}

export default function AdminLoginModal({ isOpen, onClose, onLoginSuccess }: AdminLoginModalProps) {
  const [activeTab, setActiveTab] = useState<'google' | 'password'>('google');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const email = result.user?.email;
      
      if (email === 'mr.com1971@gmail.com') {
        setSuccess('구글 관리자 인증에 성공하였습니다!');
        setTimeout(() => {
          onLoginSuccess('google');
          onClose();
        }, 1200);
      } else {
        setError(`등록되지 않은 사용자 계정입니다 (${email}). 관리자 계정(mr.com1971@gmail.com)으로 다시 시도하시거나 데모 비밀번호를 사용해 주세요.`);
      }
    } catch (err: any) {
      console.error('Google sign-in error:', err);
      setError('구글 로그인 중 오류가 발생했거나 창이 닫혔습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    setTimeout(() => {
      if (password === 'admin1234') {
        setSuccess('비밀번호가 일치합니다. 데모 관리자 모드를 시작합니다.');
        localStorage.setItem('localAdmin', 'true');
        setTimeout(() => {
          onLoginSuccess('password');
          onClose();
        }, 1200);
      } else {
        setError('비밀번호가 올바르지 않습니다. 다시 입력해주세요. (데모 비밀번호: admin1234)');
      }
      setIsLoading(false);
    }, 600);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#040812]/85 backdrop-blur-sm"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            className="relative w-full max-w-md overflow-hidden bg-[#0C1528] border border-slate-800 rounded-2xl shadow-2xl z-10 p-6 text-slate-100"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-4 mb-5">
              <div className="flex items-center gap-2">
                <div className="bg-amber-500/10 p-1.5 rounded-lg border border-amber-500/20 text-amber-500">
                  <Lock className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-white tracking-tight flex items-center gap-1.5">
                    빌드월드 관리자 인증
                    <span className="text-[9px] bg-amber-500/20 text-amber-400 border border-amber-500/30 px-1.5 py-0.5 rounded font-bold">Admin</span>
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">시공사례 등록 및 권한 관리를 위한 세션 로그인</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800/50 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Error or Success notification */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 bg-red-950/30 border border-red-500/30 rounded-xl p-3 flex gap-2 text-[11px] text-red-300 leading-relaxed"
              >
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>{error}</span>
              </motion.div>
            )}

            {success && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 bg-emerald-950/30 border border-emerald-500/30 rounded-xl p-3 flex gap-2 text-[11px] text-emerald-300 leading-relaxed"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{success}</span>
              </motion.div>
            )}

            {/* Tabs Selector */}
            <div className="flex bg-slate-950/60 border border-slate-800 rounded-xl p-1 mb-5">
              <button
                type="button"
                onClick={() => { setActiveTab('google'); setError(null); }}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'google'
                    ? 'bg-amber-500 text-slate-950 shadow-md font-extrabold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>구글 간편인증 (실서버)</span>
              </button>
              <button
                type="button"
                onClick={() => { setActiveTab('password'); setError(null); }}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'password'
                    ? 'bg-amber-500 text-slate-950 shadow-md font-extrabold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>데모 비밀번호 (테스트)</span>
              </button>
            </div>

            {/* Tab Contents */}
            {activeTab === 'google' ? (
              <div className="space-y-4 py-2">
                <div className="bg-slate-950/40 border border-slate-800/80 rounded-xl p-4 text-[11px] text-slate-400 space-y-2 leading-relaxed">
                  <div className="font-semibold text-slate-300 flex items-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
                    안내 사항
                  </div>
                  <p>
                    실서버에 시공사례를 신규 작성하거나 데이터를 유지보수하려면 지정된 관리자 이메일(<strong className="text-amber-400">mr.com1971@gmail.com</strong>) 계정으로 구글 로그인을 통과해야 합니다.
                  </p>
                  <p className="text-[10px] text-slate-500">
                    * 그 외 구글 이메일로 로그인할 경우, 조회 권한만 제공되며 쓰기권한은 거부됩니다.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={isLoading}
                  className="w-full flex items-center justify-center gap-2 bg-slate-900 border border-slate-800 hover:bg-slate-800/80 text-white font-bold text-xs py-3.5 rounded-xl transition-all shadow-md hover:border-slate-700 disabled:opacity-50"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                    <path
                      fill="#EA4335"
                      d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.67 1.47 15.02 0 12 0 7.35 0 3.37 2.67 1.42 6.56l3.89 3.02C6.22 6.84 8.9 5.04 12 5.04z"
                    />
                    <path
                      fill="#4285F4"
                      d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.51h6.43c-.28 1.44-1.09 2.67-2.3 3.49l3.58 2.78c2.1-1.94 3.78-4.79 3.78-8.42z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.31 14.54c-.24-.72-.38-1.5-.38-2.3s.14-1.58.38-2.3L1.42 6.56C.51 8.38 0 10.13 0 12s.51 3.62 1.42 5.44l3.89-2.9z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.58-2.78c-1 .67-2.28 1.07-3.6 1.07-3.1 0-5.78-1.8-6.69-4.54l-3.89 3.02C3.37 21.33 7.35 24 12 24z"
                    />
                  </svg>
                  <span>구글 관리자 계정으로 로그인</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <div className="bg-slate-950/40 border border-slate-800/80 rounded-xl p-4 text-[11px] text-slate-400 space-y-2 leading-relaxed">
                  <div className="font-semibold text-slate-300 flex items-center gap-1">
                    <KeyRound className="w-3.5 h-3.5 text-amber-500" />
                    데모 우회안내 (비밀번호 입력)
                  </div>
                  <p>
                    클라이언트 미리보기 환경 및 프레임 제약으로 구글 로그인이 불가능할 경우를 위해 데모 관리자 권한을 제공합니다.
                  </p>
                  <p className="text-amber-400 font-bold">
                    데모 비밀번호: admin1234
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">관리자 접속 패스코드</label>
                  <div className="relative">
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="비밀번호를 입력하세요"
                      required
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-3.5 pr-10 py-3 text-xs text-white focus:border-amber-500 focus:ring-1 focus:ring-amber-500/20 outline-none font-bold"
                    />
                    <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full flex items-center justify-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs py-3.5 rounded-xl transition-all shadow-lg shadow-amber-500/10 disabled:opacity-50"
                >
                  <LogIn className="w-4 h-4" />
                  <span>관리자 패스코드 확인</span>
                </button>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
