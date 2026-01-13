import { useState, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { useTheme } from '../context/ThemeContext';
import {
  Sparkles,
  Play,
  Download,
  Copy,
  Save,
  Wrench,
  Check,
  AlertCircle,
  Loader2,
  BookOpen,
  Zap,
  RefreshCw,
  Code2,
  FileCode,
  Lightbulb,
} from 'lucide-react';
import { 
  generateCode, 
  fixCode, 
  explainCode, 
  optimizeCode, 
  convertCode 
} from '../services/codeService';
import { createHistory, updateHistory } from '../services/historyService';
import toast from 'react-hot-toast';
import LivePreview from '../components/LivePreview';

const CodeGenerator = () => {
  const { isDark } = useTheme();
  const [activeTab, setActiveTab] = useState('generate');
  
  const [formData, setFormData] = useState({
    prompt: '',
    language: 'javascript',
    framework: 'none',
    styling: 'css',
    title: '',
  });
  
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [fixing, setFixing] = useState(false);
  const [explaining, setExplaining] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
  const [converting, setConverting] = useState(false);
  
  const [copied, setCopied] = useState(false);
  const [historyId, setHistoryId] = useState(null);
  const [showPreview, setShowPreview] = useState(true);
  const [error, setError] = useState(null);
  const [explanation, setExplanation] = useState('');
  const [convertToLanguage, setConvertToLanguage] = useState('python');
  
  const editorRef = useRef(null);

  const languages = [
    { value: 'html', label: 'HTML', icon: '🌐' },
    { value: 'javascript', label:  'JavaScript', icon: '⚡' },
    { value: 'typescript', label: 'TypeScript', icon: '📘' },
    { value: 'react', label: 'React', icon: '⚛️' },
    { value: 'nodejs', label: 'Node.js', icon: '🟢' },
    { value:  'python', label: 'Python', icon: '🐍' },
    { value: 'java', label: 'Java', icon:  '☕' },
    { value:  'c', label: 'C', icon: '🔧' },
  ];

  const frameworks = {
    javascript: [
      { value: 'none', label: 'None' },
      { value: 'react', label: 'React' },
      { value: 'express', label: 'Express' },
      { value: 'vue', label: 'Vue.js' },
    ],
    typescript: [
      { value: 'none', label: 'None' },
      { value: 'react', label: 'React' },
      { value: 'nextjs', label: 'Next.js' },
      { value: 'angular', label: 'Angular' },
    ],
    python: [
      { value: 'none', label: 'None' },
      { value: 'django', label: 'Django' },
      { value: 'flask', label: 'Flask' },
      { value: 'fastapi', label: 'FastAPI' },
    ],
    java: [
      { value: 'none', label: 'None' },
      { value: 'spring', label: 'Spring Boot' },
    ],
  };

  const stylings = [
    { value:  'css', label: 'Plain CSS' },
    { value:  'tailwind', label: 'Tailwind CSS' },
    { value: 'bootstrap', label: 'Bootstrap' },
    { value: 'none', label: 'None' },
  ];

  const getEditorLanguage = (lang) => {
    const map = {
      nodejs: 'javascript',
      react: 'javascript',
      c: 'c',
    };
    return map[lang] || lang;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'language' && { framework: 'none' }),
    }));
  };

  // 🔹 FEATURE 1: Code Generation
  const handleGenerate = async () => {
    if (!formData.prompt. trim()) {
      toast.error('Please enter a prompt');
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      console.log('🚀 Frontend - Generating code... ', formData);
      const response = await generateCode(formData);
      
      console.log('📥 Frontend - Response received:', response);
      
      if (response && response.data && response.data.code) {
        const generatedCode = response.data.code;
        const historyIdValue = response.data.historyId;
        
        console.log('✅ Frontend - Code length:', generatedCode.length);
        console.log('✅ Frontend - First 100 chars:', generatedCode.substring(0, 100));
        
        setCode(generatedCode);
        setHistoryId(historyIdValue);
        setShowPreview(
          formData.language === 'html' || 
          formData.language === 'react' || 
          formData.language === 'javascript'
        );
        
        toast.success('✨ Code generated successfully!');
      } else {
        console.error('❌ Frontend - Invalid response structure:', response);
        toast.error('Invalid response from server');
      }
    } catch (err) {
      console.error('❌ Frontend - Generation error:', err);
      console.error('❌ Frontend - Error response:', err.response);
      setError(err.response?.data?.message || 'Failed to generate code');
      toast.error('❌ Failed to generate code');
    } finally {
      setLoading(false);
    }
  };

  // 🔹 FEATURE 2: Code Fixing
  const handleFixCode = async () => {
    if (!code) {
      toast.error('No code to fix');
      return;
    }

    const errorMessage = error || 'Please fix any issues in this code';
    setFixing(true);
    try {
      const response = await fixCode({
        code,
        error:  errorMessage,
        language: formData.language,
        historyId,
      });
      
      if (response && response.data && response.data.code) {
        setCode(response.data.code);
        setError(null);
        toast.success('🔧 Code fixed successfully!');
      }
    } catch (err) {
      console.error('Fix error:', err);
      toast.error('❌ Failed to fix code');
    } finally {
      setFixing(false);
    }
  };

  // 🔹 FEATURE 3: Code Explanation
  const handleExplainCode = async () => {
    if (!code) {
      toast.error('No code to explain');
      return;
    }

    setExplaining(true);
    setExplanation('');
    try {
      const response = await explainCode({
        code,
        language: formData.language,
      });
      
      if (response && response.data && response.data.explanation) {
        setExplanation(response.data.explanation);
        setActiveTab('explain');
        toast.success('📖 Code explained successfully!');
      }
    } catch (err) {
      console.error('Explain error:', err);
      toast.error('❌ Failed to explain code');
    } finally {
      setExplaining(false);
    }
  };

  // 🔹 FEATURE 4: Code Optimization
  const handleOptimizeCode = async () => {
    if (!code) {
      toast.error('No code to optimize');
      return;
    }

    setOptimizing(true);
    try {
      const response = await optimizeCode({
        code,
        language: formData.language,
      });
      
      if (response && response.data && response.data.code) {
        setCode(response.data.code);
        toast.success('⚡ Code optimized successfully! ');
      }
    } catch (err) {
      console.error('Optimize error:', err);
      toast.error('❌ Failed to optimize code');
    } finally {
      setOptimizing(false);
    }
  };

  // 🔹 FEATURE 5: Code Conversion
  const handleConvertCode = async () => {
    if (!code) {
      toast.error('No code to convert');
      return;
    }

    setConverting(true);
    try {
      const response = await convertCode({
        code,
        fromLanguage: formData.language,
        toLanguage: convertToLanguage,
      });
      
      if (response && response.data && response.data.code) {
        setCode(response.data.code);
        setFormData((prev) => ({ ...prev, language: convertToLanguage }));
        toast.success(`🔄 Code converted to ${convertToLanguage}!`);
      }
    } catch (err) {
      console.error('Convert error:', err);
      toast.error('❌ Failed to convert code');
    } finally {
      setConverting(false);
    }
  };

  const handleSave = async () => {
    if (!code) {
      toast.error('No code to save');
      return;
    }

    try {
      if (historyId) {
        await updateHistory(historyId, {
          editedCode: code,
          title: formData.title || `${formData.language} - ${formData.prompt.substring(0, 50)}`,
        });
        toast.success('💾 Code updated successfully!');
      } else {
        const response = await createHistory({
          ...formData,
          generatedCode: code,
          title: formData.title || `${formData.language} - ${formData.prompt.substring(0, 50)}`,
        });
        setHistoryId(response.data._id);
        toast.success('💾 Code saved successfully!');
      }
    } catch (err) {
      console.error('Save error:', err);
      toast.error('❌ Failed to save code');
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast.success('📋 Code copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error('❌ Failed to copy code');
    }
  };

  const handleDownload = () => {
    if (! code) {
      toast.error('No code to download');
      return;
    }

    const extensions = {
      html: 'html',
      javascript: 'js',
      typescript: 'ts',
      react: 'jsx',
      nodejs: 'js',
      python: 'py',
      java: 'java',
      c: 'c',
    };

    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `code.${extensions[formData.language] || 'txt'}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('📥 Code downloaded!');
  };

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 dark:from-primary-700 dark:to-primary-800 border-b border-primary-700 dark:border-primary-900 p-3 shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center">
              <Sparkles className="w-6 h-6 mr-2 animate-pulse" />
              CodeMind AI Studio
            </h1>
            <p className="text-primary-100 mt-0.5 text-xs">
              Generate, Fix, Explain, Optimize & Convert Code with AI
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-all flex items-center gap-2 backdrop-blur-sm"
              title="Save code"
            >
              <Save className="w-4 h-4" />
              <span className="hidden md:inline">Save</span>
            </button>
            <button
              onClick={handleDownload}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-all flex items-center gap-2 backdrop-blur-sm"
              title="Download code"
            >
              <Download className="w-4 h-4" />
              <span className="hidden md:inline">Download</span>
            </button>
          </div>
        </div>
      </div>

      {/* Configuration Panel */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-3 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              💻 Language
            </label>
            <select
              name="language"
              value={formData.language}
              onChange={handleChange}
              className="input-field font-medium"
            >
              {languages.map((lang) => (
                <option key={lang.value} value={lang.value}>
                  {lang.icon} {lang.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              🛠️ Framework
            </label>
            <select
              name="framework"
              value={formData.framework}
              onChange={handleChange}
              className="input-field"
            >
              {(frameworks[formData.language] || [{ value: 'none', label:  'None' }]).map(
                (fw) => (
                  <option key={fw.value} value={fw.value}>
                    {fw.label}
                  </option>
                )
              )}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              🎨 Styling
            </label>
            <select
              name="styling"
              value={formData.styling}
              onChange={handleChange}
              className="input-field"
            >
              {stylings.map((style) => (
                <option key={style.value} value={style.value}>
                  {style.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              📝 Title (optional)
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="input-field"
              placeholder="My awesome project"
            />
          </div>
        </div>

        {/* Action Tabs */}
        <div className="flex gap-2 mb-2 overflow-x-auto pb-1">
          <button
            onClick={() => setActiveTab('generate')}
            className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'generate'
                ? 'bg-primary-600 text-white shadow-lg'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            <Code2 className="w-4 h-4" />
            Generate Code
          </button>
          <button
            onClick={() => setActiveTab('fix')}
            disabled={!code}
            className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 whitespace-nowrap disabled:opacity-50 ${
              activeTab === 'fix'
                ? 'bg-orange-600 text-white shadow-lg'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            <Wrench className="w-4 h-4" />
            Fix Code
          </button>
          <button
            onClick={() => setActiveTab('explain')}
            disabled={!code}
            className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 whitespace-nowrap disabled:opacity-50 ${
              activeTab === 'explain'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Explain Code
          </button>
          <button
            onClick={() => setActiveTab('optimize')}
            disabled={!code}
            className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 whitespace-nowrap disabled:opacity-50 ${
              activeTab === 'optimize'
                ? 'bg-green-600 text-white shadow-lg'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            <Zap className="w-4 h-4" />
            Optimize Code
          </button>
          <button
            onClick={() => setActiveTab('convert')}
            disabled={!code}
            className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 whitespace-nowrap disabled:opacity-50 ${
              activeTab === 'convert'
                ? 'bg-purple-600 text-white shadow-lg'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            <RefreshCw className="w-4 h-4" />
            Convert Code
          </button>
        </div>

        {/* Tab Content */}
        <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
          {activeTab === 'generate' && (
            <div className="flex gap-3">
              <div className="flex-1">
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  ✨ What do you want to build?
                </label>
                <textarea
                  name="prompt"
                  value={formData.prompt}
                  onChange={handleChange}
                  className="input-field h-20 resize-none"
                  placeholder="Example: Create a responsive login form with email, password fields and a remember me checkbox.  Add form validation and a modern design."
                />
              </div>
              <button
                onClick={handleGenerate}
                disabled={loading}
                className="btn-primary px-8 flex items-center self-end h-12 shadow-lg hover:shadow-xl transition-all"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    Generate
                  </>
                )}
              </button>
            </div>
          )}

          {activeTab === 'fix' && (
            <div className="flex gap-3">
              <div className="flex-1">
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  🔧 Describe the error or issue (optional)
                </label>
                <textarea
                  value={error || ''}
                  onChange={(e) => setError(e.target.value)}
                  className="input-field h-20 resize-none"
                  placeholder="Example: The function returns undefined instead of the calculated value.  Fix the logic."
                />
              </div>
              <button
                onClick={handleFixCode}
                disabled={fixing || !code}
                className="bg-orange-600 hover:bg-orange-700 text-white px-8 rounded-lg flex items-center self-end h-12 shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
              >
                {fixing ?  (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Wrench className="w-5 h-5 mr-2" />
                    Fix Code
                  </>
                )}
              </button>
            </div>
          )}

          {activeTab === 'explain' && (
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">
                  📖 Code Explanation
                </label>
                <button
                  onClick={handleExplainCode}
                  disabled={explaining || !code}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg flex items-center shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
                >
                  {explaining ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <BookOpen className="w-4 h-4 mr-2" />
                  )}
                  Explain
                </button>
              </div>
              {explanation ? (
                <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 max-h-96 overflow-y-auto">
                  <div className="prose dark:prose-invert max-w-none">
                    {explanation.split('\n').map((line, i) => (
                      <p key={i} className="text-sm text-gray-700 dark:text-gray-300 mb-2">
                        {line}
                      </p>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                  <Lightbulb className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>Click "Explain" to understand how your code works</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'optimize' && (
            <div className="flex gap-3">
              <div className="flex-1">
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  ⚡ Optimize your code for better performance, readability, and best practices
                </label>
                <p className="text-xs text-gray-500 dark: text-gray-400">
                  AI will analyze and improve your code structure, performance, and maintainability
                </p>
              </div>
              <button
                onClick={handleOptimizeCode}
                disabled={optimizing || !code}
                className="bg-green-600 hover: bg-green-700 text-white px-8 rounded-lg flex items-center self-end h-12 shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
              >
                {optimizing ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Zap className="w-5 h-5 mr-2" />
                    Optimize
                  </>
                )}
              </button>
            </div>
          )}

          {activeTab === 'convert' && (
            <div className="flex gap-3">
              <div className="flex-1">
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  🔄 Convert from {formData.language} to:
                </label>
                <select
                  value={convertToLanguage}
                  onChange={(e) => setConvertToLanguage(e.target.value)}
                  className="input-field max-w-xs"
                >
                  {languages
                    .filter((lang) => lang.value !== formData.language)
                    . map((lang) => (
                      <option key={lang.value} value={lang.value}>
                        {lang.icon} {lang.label}
                      </option>
                    ))}
                </select>
              </div>
              <button
                onClick={handleConvertCode}
                disabled={converting || !code}
                className="bg-purple-600 hover: bg-purple-700 text-white px-8 rounded-lg flex items-center self-end h-12 shadow-lg hover: shadow-xl transition-all disabled: opacity-50"
              >
                {converting ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <RefreshCw className="w-5 h-5 mr-2" />
                    Convert
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {error && activeTab === 'generate' && (
          <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark: border-red-800 rounded-lg flex items-start">
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 mr-3 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium text-red-800 dark:text-red-200">{error}</p>
            </div>
          </div>
        )}
      </div>

      {/* Editor and Preview */}
      <div className="flex-1 flex overflow-hidden">
        {/* Code Editor */}
        <div className="flex-1 flex flex-col border-r border-gray-200 dark:border-gray-700">
          {/* Editor Toolbar */}
          <div className="bg-gray-100 dark:bg-gray-800 px-4 py-2 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FileCode className="w-5 h-5 text-primary-600 dark:text-primary-400" />
              <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                Code Editor
              </span>
              <span className="text-xs px-2 py-1 bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 rounded-full">
                {formData.language}
              </span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleCopy}
                className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
                title="Copy code"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-green-600 dark:text-green-400" />
                ) : (
                  <Copy className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                )}
              </button>
              {(formData.language === 'html' || formData.language === 'react' || formData.language === 'javascript') && (
                <button
                  onClick={() => setShowPreview(!showPreview)}
                  className={`p-2 rounded-lg transition-colors ${
                    showPreview
                      ? 'bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-400'
                      : 'hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-600 dark: text-gray-400'
                  }`}
                  title="Toggle preview"
                >
                  <Play className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Monaco Editor */}
          <div className="flex-1">
            <Editor
              height="100%"
              language={getEditorLanguage(formData.language)}
              value={code}
              onChange={(value) => setCode(value || '')}
              onMount={handleEditorDidMount}
              theme={isDark ? 'vs-dark' : 'light'}
              options={{
                minimap: { enabled: true },
                fontSize: 14,
                fontFamily: "'Fira Code', 'Cascadia Code', monospace",
                fontLigatures: true,
                wordWrap: 'on',
                automaticLayout: true,
                scrollBeyondLastLine: false,
                tabSize: 2,
                formatOnPaste: true,
                formatOnType: true,
                suggestOnTriggerCharacters: true,
                quickSuggestions: true,
                folding: true,
                lineNumbers: 'on',
                renderLineHighlight: 'all',
                cursorBlinking: 'smooth',
                smoothScrolling: true,
              }}
            />
          </div>
        </div>

        {/* Live Preview */}
        {showPreview && (formData.language === 'html' || formData.language === 'react' || formData.language === 'javascript') && (
          <div className="flex-1 flex flex-col">
            <div className="bg-gray-100 dark:bg-gray-800 px-4 py-2 border-b border-gray-200 dark:border-gray-700 flex items-center gap-3">
              <Play className="w-5 h-5 text-green-600 dark:text-green-400" />
              <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                Live Preview
              </span>
            </div>
            <LivePreview code={code} language={formData.language} styling={formData.styling} />
          </div>
        )}
      </div>
    </div>
  );
};

export default CodeGenerator;