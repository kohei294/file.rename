import React, { useState } from 'react';
import { LoaderIcon, LoginIcon } from './Icons';

interface LoginProps {
  onLoginSuccess: () => void;
}

export const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading || !password) return;
    setError('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ password }),
      });

      if (response.ok) {
        onLoginSuccess();
        return;
      }
      
      // エラーハンドリングを強化
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const data = await response.json();
        setError(data.error || `エラーが発生しました (Status: ${response.status})`);
      } else {
        // レスポンスがJSONでない場合 (VercelのHTMLエラーページなど)
        if (response.status === 500) {
          setError('サーバーで内部エラーが発生しました。設定を確認してください。');
        } else if (response.status === 404) {
          setError('APIエンドポイントが見つかりませんでした。');
        } else {
          setError(`予期せぬエラーが発生しました (Status: ${response.status})`);
        }
      }
    } catch (err) {
      setError('ネットワークエラーが発生しました。接続を確認してください。');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-slate-50 dark:bg-slate-900 p-4 antialiased">
      <div className="w-full max-w-xs space-y-8">
        <header className="text-center">
          <h1 className="text-2xl font-semibold text-slate-800 dark:text-white tracking-tight">
            スマートファイル名ジェネレーター
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            続行するにはパスワードを入力してください
          </p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label
              htmlFor="password"
              className="sr-only"
            >
              パスワード
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full appearance-none bg-transparent border-0 border-b border-slate-300 dark:border-slate-600 py-3 text-center text-lg text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-0 focus:border-slate-700 dark:focus:border-slate-200 transition-colors"
              placeholder="パスワード"
            />
          </div>

          {error && (
            <p className="text-sm text-center text-red-500 dark:text-red-400" role="alert">
                {error}
            </p>
          )}

          <div>
            <button
              type="submit"
              disabled={isLoading || !password}
              className="w-full inline-flex items-center justify-center px-4 py-3 border border-transparent text-sm font-medium rounded-md text-white bg-slate-900 hover:bg-slate-700 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-50 dark:focus:ring-offset-slate-900 focus:ring-slate-500 disabled:bg-slate-300 dark:disabled:bg-slate-700 disabled:text-slate-500 dark:disabled:text-slate-400 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? (
                <LoaderIcon className="w-5 h-5 mr-2" />
              ) : (
                <LoginIcon className="w-5 h-5 mr-2" />
              )}
              <span>{isLoading ? '確認中...' : 'ログイン'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
