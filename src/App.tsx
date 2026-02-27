import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Scale, 
  ArrowRightLeft, 
  Target, 
  Loader2, 
  CheckCircle2, 
  XCircle, 
  Lightbulb, 
  AlertTriangle,
  ChevronRight,
  Sparkles,
  User,
  Crown,
  Settings,
  CreditCard,
  Zap,
  ShieldCheck,
  Infinity as InfinityIcon,
  X
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { analyzeDecision } from './services/geminiService';
import { AnalysisType, ProsConsResult, ComparisonResult, SWOTResult } from './types';
import { SubscriptionProvider, useSubscription } from './contexts/SubscriptionContext';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

function AppContent() {
  const [decision, setDecision] = useState('');
  const [analysisType, setAnalysisType] = useState<AnalysisType>('PROS_CONS');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [showPaywall, setShowPaywall] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const { state, incrementUsage, remainingUses, upgradeToPremium, cancelSubscription } = useSubscription();

  const handleAnalyze = async () => {
    if (!decision.trim()) return;
    
    // Check usage limit
    if (state.plan === 'BASIC' && remainingUses <= 0) {
      setShowPaywall(true);
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await analyzeDecision(decision, analysisType);
      // Increment usage only on success
      incrementUsage();
      setResult(data);
    } catch (err) {
      console.error(err);
      setError('Failed to analyze. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-900 font-sans selection:bg-indigo-100">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-slate-900 rounded-xl flex items-center justify-center text-white shadow-sm">
              <Scale size={20} strokeWidth={2.5} />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">Decisiv</h1>
            {state.plan === 'PREMIUM' && (
              <div className="flex items-center gap-1 bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border border-amber-200 ml-1">
                <Crown size={10} />
                Premium
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-3">
            {state.plan === 'BASIC' && (
              <button 
                onClick={() => setShowPaywall(true)}
                className="hidden md:flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
              >
                <Zap size={14} fill="currentColor" />
                Upgrade
              </button>
            )}
            <button 
              onClick={() => setShowSettings(true)}
              className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500"
            >
              <Settings size={20} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-12">
        {/* Intro */}
        <div className="mb-10 text-center">
          <h2 className="text-4xl font-bold text-slate-900 mb-4 tracking-tight">
            Stuck on a decision?
          </h2>
          <p className="text-lg text-slate-600">
            Let AI weigh the options and help you break the tie.
          </p>
          {state.plan === 'BASIC' && (
            <div className="mt-4 inline-flex items-center gap-2 bg-slate-100 px-3 py-1 rounded-full text-xs font-medium text-slate-500">
              <Sparkles size={12} className="text-indigo-500" />
              {remainingUses} uses left today
            </div>
          )}
        </div>

        {/* Input Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-8">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                What's on your mind?
              </label>
              <textarea
                value={decision}
                onChange={(e) => setDecision(e.target.value)}
                placeholder="e.g., Should I move to New York or stay in San Francisco? or Should I buy a Tesla Model 3 or a BMW i4?"
                className="w-full min-h-[120px] p-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none text-slate-800 placeholder:text-slate-400"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <TypeButton
                active={analysisType === 'PROS_CONS'}
                onClick={() => setAnalysisType('PROS_CONS')}
                icon={<Scale size={18} />}
                label="Pros & Cons"
              />
              <TypeButton
                active={analysisType === 'COMPARISON'}
                onClick={() => setAnalysisType('COMPARISON')}
                icon={<ArrowRightLeft size={18} />}
                label="Comparison"
              />
              <TypeButton
                active={analysisType === 'SWOT'}
                onClick={() => setAnalysisType('SWOT')}
                icon={<Target size={18} />}
                label="SWOT"
              />
            </div>

            <button
              onClick={handleAnalyze}
              disabled={loading || !decision.trim()}
              className={cn(
                "w-full py-4 rounded-xl font-semibold text-white transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-200",
                loading || !decision.trim() 
                  ? "bg-slate-300 cursor-not-allowed shadow-none" 
                  : "bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98]"
              )}
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  Analyzing with AI...
                </>
              ) : (
                <>
                  <Sparkles size={20} />
                  Break the Tie
                </>
              )}
            </button>
          </div>
        </div>

        {/* Error State */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-xl mb-8 flex items-center gap-3"
            >
              <XCircle size={20} />
              <p className="text-sm font-medium">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results Section */}
        <AnimatePresence mode="wait">
          {result && (
            <motion.div
              key={analysisType}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              {analysisType === 'PROS_CONS' && <ProsConsView data={result} />}
              {analysisType === 'COMPARISON' && <ComparisonView data={result} />}
              {analysisType === 'SWOT' && <SWOTView data={result} />}

              {/* Verdict */}
              <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-8">
                <div className="flex items-center gap-2 mb-4 text-indigo-700">
                  <Lightbulb size={24} />
                  <h3 className="text-xl font-bold">The Verdict</h3>
                </div>
                <p className="text-indigo-900 leading-relaxed text-lg italic">
                  "{result.verdict}"
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Paywall Modal */}
      <Modal isOpen={showPaywall} onClose={() => setShowPaywall(false)}>
        <div className="text-center">
          <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600 mx-auto mb-6">
            <Crown size={32} fill="currentColor" />
          </div>
          <h3 className="text-2xl font-bold text-slate-900 mb-2">Choose Your Plan</h3>
          <p className="text-slate-600 mb-8">
            {remainingUses <= 0 
              ? "You've reached your daily limit. Upgrade to Premium for unlimited access."
              : "Unlock the full potential of Decisiv with Premium features."}
          </p>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden mb-8">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="p-3 font-bold text-slate-500">Feature</th>
                  <th className="p-3 font-bold text-slate-500 text-center">Basic</th>
                  <th className="p-3 font-bold text-indigo-600 text-center">Premium</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <ComparisonRow label="Daily Analysis" basic="5 uses" premium="Unlimited" highlight />
                <ComparisonRow label="AI Reasoning" basic="Standard" premium="Advanced" />
                <ComparisonRow label="Premium Badge" basic="No" premium="Yes" />
                <ComparisonRow label="Ad-free" basic="No" premium="Yes" />
              </tbody>
            </table>
          </div>

          <div className="bg-indigo-50 rounded-2xl p-6 mb-6 border border-indigo-100 text-left">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-bold text-indigo-900">Premium Membership</span>
              <span className="text-2xl font-black text-indigo-600">₱99<span className="text-sm font-normal text-indigo-400">/mo</span></span>
            </div>
            <p className="text-xs text-indigo-700/70">Auto-renewable monthly subscription. Cancel anytime.</p>
          </div>

          <button 
            onClick={() => {
              upgradeToPremium();
              setShowPaywall(false);
            }}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-200 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
          >
            <Sparkles size={18} />
            Subscribe Now for ₱99/month
          </button>
        </div>
      </Modal>

      {/* Settings Modal */}
      <Modal isOpen={showSettings} onClose={() => setShowSettings(false)}>
        <div className="p-2">
          <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
            <Settings size={20} className="text-slate-400" />
            Account Settings
          </h3>

          <div className="space-y-6">
            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Current Plan</p>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-slate-900">
                      {state.plan === 'PREMIUM' ? 'Premium Plan' : 'Basic Plan'}
                    </span>
                    {state.plan === 'PREMIUM' && (
                      <span className="bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border border-amber-200">
                        Active
                      </span>
                    )}
                  </div>
                </div>
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-slate-400 border border-slate-200">
                  {state.plan === 'PREMIUM' ? <Crown size={20} className="text-amber-500" /> : <User size={20} />}
                </div>
              </div>

              {state.plan === 'BASIC' ? (
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Daily Usage</span>
                    <span className="font-bold text-slate-700">{state.usageCount} / 5</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-indigo-600 h-full transition-all duration-500" 
                      style={{ width: `${(state.usageCount / 5) * 100}%` }}
                    />
                  </div>
                  <button 
                    onClick={() => {
                      setShowSettings(false);
                      setShowPaywall(true);
                    }}
                    className="w-full py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-bold mt-2"
                  >
                    Upgrade to Premium
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Next Billing Date</span>
                    <span className="font-bold text-slate-700">{state.expiryDate}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Status</span>
                    <span className={cn("font-bold", state.isCancelled ? "text-rose-500" : "text-emerald-500")}>
                      {state.isCancelled ? 'Cancelled (Ends soon)' : 'Auto-renewing'}
                    </span>
                  </div>
                  {!state.isCancelled && (
                    <button 
                      onClick={cancelSubscription}
                      className="w-full py-2.5 bg-white border border-slate-200 text-slate-600 rounded-lg text-sm font-bold mt-2 hover:bg-slate-50"
                    >
                      Cancel Subscription
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-1">
              <SettingsLink icon={<CreditCard size={18} />} label="Payment Methods" />
              <SettingsLink icon={<ShieldCheck size={18} />} label="Privacy & Security" />
              <SettingsLink icon={<AlertTriangle size={18} />} label="Help & Support" />
            </div>
          </div>
        </div>
      </Modal>

      <footer className="py-12 border-t border-slate-200 mt-12">
        <div className="max-w-5xl mx-auto px-6 text-center text-slate-400 text-sm">
          <p>© {new Date().getFullYear()} Decisiv. Powered by Gemini AI.</p>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <SubscriptionProvider>
      <AppContent />
    </SubscriptionProvider>
  );
}

function TypeButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex flex-col items-center justify-center gap-2 p-4 rounded-xl border-2 transition-all",
        active 
          ? "border-indigo-600 bg-indigo-50 text-indigo-700" 
          : "border-slate-100 bg-slate-50 text-slate-500 hover:border-slate-200 hover:bg-slate-100"
      )}
    >
      {icon}
      <span className="text-xs font-bold uppercase tracking-wider">{label}</span>
    </button>
  );
}

function FeatureItem({ icon, label }: { icon: React.ReactNode, label: string }) {
  return (
    <div className="flex items-center gap-3 text-slate-600">
      <div className="text-indigo-500">{icon}</div>
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}

function ComparisonRow({ label, basic, premium, highlight }: { label: string, basic: string, premium: string, highlight?: boolean }) {
  return (
    <tr>
      <td className="p-3 text-slate-600 font-medium">{label}</td>
      <td className="p-3 text-slate-400 text-center">{basic}</td>
      <td className={cn("p-3 text-center font-bold", highlight ? "text-indigo-600" : "text-slate-900")}>{premium}</td>
    </tr>
  );
}

function SettingsLink({ icon, label }: { icon: React.ReactNode, label: string }) {
  return (
    <button className="w-full flex items-center justify-between p-3 hover:bg-slate-50 rounded-xl transition-colors group">
      <div className="flex items-center gap-3 text-slate-600">
        <div className="text-slate-400 group-hover:text-indigo-500 transition-colors">{icon}</div>
        <span className="text-sm font-medium">{label}</span>
      </div>
      <ChevronRight size={16} className="text-slate-300" />
    </button>
  );
}

function Modal({ isOpen, onClose, children }: { isOpen: boolean, onClose: () => void, children: React.ReactNode }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-6"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 m-auto w-full max-w-md h-fit bg-white rounded-3xl shadow-2xl z-[60] overflow-hidden border border-slate-200"
          >
            <div className="relative p-8">
              <button 
                onClick={onClose}
                className="absolute top-6 right-6 p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400"
              >
                <X size={20} />
              </button>
              {children}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function ProsConsView({ data }: { data: ProsConsResult }) {
  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2 mb-4 text-emerald-600">
          <CheckCircle2 size={20} />
          <h3 className="font-bold uppercase tracking-wider text-sm">Pros</h3>
        </div>
        <ul className="space-y-3">
          {(data.pros || []).map((pro, i) => (
            <li key={i} className="flex gap-3 text-slate-700 leading-relaxed">
              <ChevronRight size={16} className="mt-1 flex-shrink-0 text-emerald-400" />
              <span>{pro}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2 mb-4 text-rose-600">
          <XCircle size={20} />
          <h3 className="font-bold uppercase tracking-wider text-sm">Cons</h3>
        </div>
        <ul className="space-y-3">
          {(data.cons || []).map((con, i) => (
            <li key={i} className="flex gap-3 text-slate-700 leading-relaxed">
              <ChevronRight size={16} className="mt-1 flex-shrink-0 text-rose-400" />
              <span>{con}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function ComparisonView({ data }: { data: ComparisonResult }) {
  const options = data.options || [];
  const criteria = data.criteria || [];
  const comparisonData = data.data || {};

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-bottom border-slate-200">
              <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-500 border-r border-slate-200">Criteria</th>
              {options.map((option, i) => (
                <th key={i} className="p-4 text-sm font-bold text-slate-900 min-w-[150px]">{option}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {criteria.map((criterion, i) => (
              <tr key={i} className="border-t border-slate-100 hover:bg-slate-50/50 transition-colors">
                <td className="p-4 text-sm font-semibold text-slate-700 bg-slate-50/30 border-r border-slate-200">{criterion}</td>
                {options.map((option, j) => (
                  <td key={j} className="p-4 text-sm text-slate-600 leading-relaxed">
                    {comparisonData[option]?.[i] || comparisonData[option.toLowerCase()]?.[i] || 'N/A'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SWOTView({ data }: { data: SWOTResult }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <SWOTCard 
        title="Strengths" 
        items={data.strengths || []} 
        color="bg-emerald-50 text-emerald-700 border-emerald-100" 
        icon={<CheckCircle2 size={18} />}
      />
      <SWOTCard 
        title="Weaknesses" 
        items={data.weaknesses || []} 
        color="bg-rose-50 text-rose-700 border-rose-100" 
        icon={<XCircle size={18} />}
      />
      <SWOTCard 
        title="Opportunities" 
        items={data.opportunities || []} 
        color="bg-blue-50 text-blue-700 border-blue-100" 
        icon={<Lightbulb size={18} />}
      />
      <SWOTCard 
        title="Threats" 
        items={data.threats || []} 
        color="bg-amber-50 text-amber-700 border-amber-100" 
        icon={<AlertTriangle size={18} />}
      />
    </div>
  );
}

function SWOTCard({ title, items, color, icon }: { title: string, items: string[], color: string, icon: React.ReactNode }) {
  return (
    <div className={cn("p-6 rounded-2xl border shadow-sm", color)}>
      <div className="flex items-center gap-2 mb-4">
        {icon}
        <h3 className="font-bold uppercase tracking-wider text-sm">{title}</h3>
      </div>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2 text-sm leading-relaxed opacity-90">
            <span className="mt-1.5 w-1 h-1 rounded-full bg-current flex-shrink-0" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
