import React, { useState, useEffect, useCallback } from 'react';
import { Separator, FilenameOptions } from './types';
import { generateFilenameDescription } from './services/geminiService';
import { SparklesIcon, CopyIcon, CheckIcon, LoaderIcon } from './components/Icons';
import { Card, CardHeader, CardContent } from './components/Card';
import { Login } from './components/Login';

const getFormattedDate = () => new Date().toISOString().slice(0, 10);

// Helper component defined outside the main component to prevent re-renders
interface SwitchProps {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}

const Switch: React.FC<SwitchProps> = ({ id, checked, onChange, label }) => (
  <label htmlFor={id} className="flex items-center cursor-pointer select-none">
    <div className="relative">
      <input
        type="checkbox"
        id={id}
        className="sr-only"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <div className={`block h-8 w-14 rounded-full transition-colors ${checked ? 'bg-primary-600' : 'bg-slate-300 dark:bg-slate-600'}`}></div>
      <div className={`dot absolute left-1 top-1 h-6 w-6 rounded-full bg-white transition-transform ${checked ? 'translate-x-6' : ''}`}></div>
    </div>
    <span className="ml-3 text-slate-700 dark:text-slate-300 font-medium">{label}</span>
  </label>
);


const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Filename parts
  const [date, setDate] = useState(getFormattedDate());
  const [project, setProject] = useState('プロジェクトX');
  const [description, setDescription] = useState('月次報告書');
  const [version, setVersion] = useState('v1');
  const [extension, setExtension] = useState('pdf');
  
  // Filename structure options
  const [options, setOptions] = useState<FilenameOptions>({
    useDate: true,
    useProject: true,
    useVersion: false,
  });
  const [separator, setSeparator] = useState<Separator>(Separator.UNDERSCORE);
  
  // AI Feature state
  const [longDescription, setLongDescription] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Output state
  const [generatedFilename, setGeneratedFilename] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Check session storage for auth state on initial load
    const loggedIn = sessionStorage.getItem('isAuthenticated') === 'true';
    if (loggedIn) {
        setIsAuthenticated(true);
    }
  }, []);
  
  const handleLoginSuccess = () => {
    sessionStorage.setItem('isAuthenticated', 'true');
    setIsAuthenticated(true);
  };


  useEffect(() => {
    const parts = [
      options.useDate ? date : '',
      options.useProject ? project : '',
      description,
      options.useVersion ? version : '',
    ].filter(part => part && part.trim() !== '');

    const baseName = parts.join(separator);
    const finalExtension = extension.trim().replace(/^\./, ''); // Remove leading dot if present
    
    setGeneratedFilename(finalExtension ? `${baseName}.${finalExtension}` : baseName);
  }, [date, project, description, version, extension, separator, options]);
  
  const handleGenerateDescription = useCallback(async () => {
    if (!longDescription.trim()) {
      setAiError('要約するための説明文を入力してください。');
      return;
    }
    setIsGenerating(true);
    setAiError(null);
    try {
      const shortDesc = await generateFilenameDescription(longDescription);
      setDescription(shortDesc);
    } catch (error) {
      setAiError(error instanceof Error ? error.message : '不明なエラーが発生しました。');
    } finally {
      setIsGenerating(false);
    }
  }, [longDescription]);
  
  const handleCopyToClipboard = useCallback(() => {
    if (generatedFilename) {
      navigator.clipboard.writeText(generatedFilename);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [generatedFilename]);
  
  if (!isAuthenticated) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-900 bg-gradient-to-br from-white via-slate-50 to-slate-100 dark:from-slate-900 dark:via-slate-900 dark:to-black">
      <main className="container mx-auto px-4 py-8 sm:py-12 md:py-16">
        <div className="max-w-2xl mx-auto space-y-8">
          <header className="text-center">
            <h1 className="text-4xl sm:text-5xl font-bold text-slate-800 dark:text-white tracking-tight">
              スマートファイル名
            </h1>
            <p className="mt-4 text-lg text-slate-600 dark:text-slate-400">
              ルールとAIで一貫性のあるファイル名を生成します。
            </p>
          </header>

          <Card>
            <CardHeader>
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white">1. AIで説明を生成 (オプション)</h2>
            </CardHeader>
            <CardContent className="space-y-4">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                    ファイルの内容を文章で入力すると、AIがファイル名に適した短い説明を生成します。
                </p>
                <textarea
                    value={longDescription}
                    onChange={(e) => setLongDescription(e.target.value)}
                    placeholder="例: 2024年度第3四半期の営業実績に関する詳細なレポート"
                    className="w-full h-24 p-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition"
                    disabled={isGenerating}
                />
                 {aiError && <p className="text-sm text-red-500">{aiError}</p>}
                <button
                  onClick={handleGenerateDescription}
                  disabled={isGenerating || !longDescription}
                  className="w-full inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:bg-slate-400 dark:disabled:bg-slate-600 disabled:cursor-not-allowed transition-colors"
                >
                  {isGenerating ? (
                    <LoaderIcon className="w-5 h-5 mr-2"/>
                  ) : (
                    <SparklesIcon className="w-5 h-5 mr-2" />
                  )}
                  <span>{isGenerating ? '生成中...' : 'ファイル名用の説明を生成'}</span>
                </button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">2. ファイル名の要素を入力</h2>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="date" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">日付</label>
                        <input type="date" id="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full p-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md focus:ring-primary-500 focus:border-primary-500"/>
                    </div>
                    <div>
                        <label htmlFor="project" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">プロジェクト名</label>
                        <input type="text" id="project" value={project} onChange={(e) => setProject(e.target.value)} placeholder="プロジェクト名" className="w-full p-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md focus:ring-primary-500 focus:border-primary-500"/>
                    </div>
                </div>
                 <div>
                    <label htmlFor="description" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">説明</label>
                    <input type="text" id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="ファイルの説明" className="w-full p-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md focus:ring-primary-500 focus:border-primary-500"/>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="version" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">バージョン</label>
                        <input type="text" id="version" value={version} onChange={(e) => setVersion(e.target.value)} placeholder="v1, rev2など" className="w-full p-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md focus:ring-primary-500 focus:border-primary-500"/>
                    </div>
                    <div>
                        <label htmlFor="extension" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">拡張子</label>
                        <input type="text" id="extension" value={extension} onChange={(e) => setExtension(e.target.value)} placeholder="txt, jpg" className="w-full p-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md focus:ring-primary-500 focus:border-primary-500"/>
                    </div>
                </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">3. フォーマットを設定</h2>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-3">
                    <h3 className="font-medium text-slate-700 dark:text-slate-300">含める要素</h3>
                    <div className="flex flex-wrap gap-x-6 gap-y-3">
                        <Switch id="useDate" label="日付" checked={options.useDate} onChange={(c) => setOptions(o => ({...o, useDate: c}))} />
                        <Switch id="useProject" label="プロジェクト" checked={options.useProject} onChange={(c) => setOptions(o => ({...o, useProject: c}))} />
                        <Switch id="useVersion" label="バージョン" checked={options.useVersion} onChange={(c) => setOptions(o => ({...o, useVersion: c}))} />
                    </div>
                </div>
                <div>
                  <label htmlFor="separator" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">区切り文字</label>
                  <select
                    id="separator"
                    value={separator}
                    onChange={(e) => setSeparator(e.target.value as Separator)}
                    className="w-full p-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value={Separator.UNDERSCORE}>アンダースコア ( _ )</option>
                    <option value={Separator.HYPHEN}>ハイフン ( - )</option>
                    <option value={Separator.PERIOD}>ピリオド ( . )</option>
                  </select>
                </div>
            </CardContent>
          </Card>

          <Card className="sticky bottom-4 z-10">
              <CardContent className="flex items-center justify-between gap-4">
                <p className="flex-1 font-mono text-sm sm:text-base bg-slate-100 dark:bg-slate-900/80 p-3 rounded-md overflow-x-auto whitespace-nowrap">
                  {generatedFilename || 'ファイル名プレビュー'}
                </p>
                <button
                  onClick={handleCopyToClipboard}
                  disabled={!generatedFilename}
                  className={`w-12 h-12 flex-shrink-0 inline-flex items-center justify-center p-2 rounded-md transition-colors ${
                    copied
                      ? 'bg-green-100 dark:bg-green-800 text-green-600 dark:text-green-300'
                      : 'bg-primary-600 hover:bg-primary-700 text-white disabled:bg-slate-400 dark:disabled:bg-slate-600'
                  }`}
                >
                  <span className="sr-only">Copy</span>
                  {copied ? <CheckIcon className="w-6 h-6" /> : <CopyIcon className="w-6 h-6" />}
                </button>
              </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default App;