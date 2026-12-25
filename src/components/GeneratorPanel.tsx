import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Dices,
  PlusCircle,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { Dict, Lang } from '../i18n';
import {
  analyzePassword,
  generatePassphrase,
  generateRandomPassword,
  type PassphraseOptions,
  type RandomPasswordOptions,
} from '../utils/passwordEngine';

interface GeneratorPanelProps {
  lang: Lang;
  t: Dict;
  password: string;
  onPasswordChange: (value: string) => void;
  onSaveToVault: (password: string) => void;
}

type GenMode = 'random' | 'passphrase';

export function GeneratorPanel({
  lang,
  t,
  password,
  onPasswordChange,
  onSaveToVault,
}: GeneratorPanelProps) {
  const [mode, setMode] = useState<GenMode>('random');
  const [copied, setCopied] = useState(false);

  const [randomOpts, setRandomOpts] = useState<RandomPasswordOptions>({
    length: 20,
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
    excludeAmbiguous: false,
  });

  const [phraseOpts, setPhraseOpts] = useState<Omit<PassphraseOptions, 'lang'>>({
    wordCount: 4,
    separator: '-',
    includeNumbers: true,
    capitalize: false,
  });

  const analysis = useMemo(() => analyzePassword(password), [password]);

  const handleGenerate = (nextMode = mode, nextRandom = randomOpts, nextPhrase = phraseOpts) => {
    const generated =
      nextMode === 'random'
        ? generateRandomPassword(nextRandom)
        : generatePassphrase({ ...nextPhrase, lang });
    onPasswordChange(generated);
    setCopied(false);
  };

  const handleModeSwitch = (next: GenMode) => {
    setMode(next);
    handleGenerate(next, randomOpts, phraseOpts);
  };

  const updateRandom = (patch: Partial<RandomPasswordOptions>) => {
    const next = { ...randomOpts, ...patch };
    // Prevent disabling all 4 character sets simultaneously
    if (!next.uppercase && !next.lowercase && !next.numbers && !next.symbols) {
      return;
    }
    setRandomOpts(next);
    handleGenerate('random', next, phraseOpts);
  };

  const updatePhrase = (patch: Partial<Omit<PassphraseOptions, 'lang'>>) => {
    const next = { ...phraseOpts, ...patch };
    setPhraseOpts(next);
    handleGenerate('passphrase', randomOpts, next);
  };

  const handleCopy = async () => {
    if (!password) return;
    try {
      await navigator.clipboard.writeText(password);
    } catch {
      // Clipboard API may be unavailable in restricted headless contexts
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const tierMeta = {
    weak: {
      label: t.tierWeak,
      bars: 1,
      barColor: 'bg-rose-500',
      textColor: 'text-rose-400',
      badgeBg: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
      ring: 'border-rose-500/50 focus-within:border-rose-400',
    },
    fair: {
      label: t.tierFair,
      bars: 2,
      barColor: 'bg-amber-400',
      textColor: 'text-amber-300',
      badgeBg: 'border-amber-400/40 bg-amber-400/15 text-amber-200',
      ring: 'border-amber-400/40 focus-within:border-amber-300',
    },
    strong: {
      label: t.tierStrong,
      bars: 3,
      barColor: 'bg-emerald-400',
      textColor: 'text-emerald-300',
      badgeBg: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
      ring: 'border-emerald-500/40 focus-within:border-emerald-400',
    },
    unbreakable: {
      label: t.tierUnbreakable,
      bars: 4,
      barColor: 'bg-emerald-400',
      textColor: 'text-emerald-300',
      badgeBg: 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200',
      ring: 'border-emerald-500/50 focus-within:border-emerald-400',
    },
  }[analysis.tier];

  const primaryWarning = useMemo(() => {
    if (analysis.warnings.includes('common')) return t.warnCommon;
    if (analysis.warnings.includes('cityYear')) return t.warnCityYear;
    if (analysis.warnings.includes('sequential')) return t.warnSequential;
    if (analysis.warnings.includes('repeated')) return t.warnRepeated;
    if (analysis.warnings.includes('short')) return t.warnShort;
    return null;
  }, [analysis.warnings, t]);

  return (
    <section className="flex h-full min-h-0 flex-col gap-2.5 rounded-2xl border border-white/10 bg-[#111216] p-3.5 shadow-xl">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <h1 className="flex items-center gap-1.5 text-sm font-bold tracking-tight text-zinc-100">
            <Dices className="h-4 w-4 text-emerald-400" />
            <span>{t.genTitle}</span>
          </h1>
          <p className="mt-0.5 text-[11px] text-zinc-400">{t.genSubtitle}</p>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-[#09090b] p-1">
        <button
          type="button"
          data-testid="tab-random"
          onClick={() => handleModeSwitch('random')}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition ${
            mode === 'random'
              ? 'bg-emerald-500/18 text-emerald-300 shadow-sm ring-1 ring-emerald-500/35'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>{t.modeRandom}</span>
        </button>
        <button
          type="button"
          data-testid="tab-passphrase"
          onClick={() => handleModeSwitch('passphrase')}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition ${
            mode === 'passphrase'
              ? 'bg-emerald-500/18 text-emerald-300 shadow-sm ring-1 ring-emerald-500/35'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Dices className="h-3.5 w-3.5" />
          <span>{t.modePassphrase}</span>
        </button>
      </div>

      {/* Password Display & Live Tester Input */}
      <div className={`rounded-xl border bg-[#09090b] p-2.5 transition ${tierMeta.ring}`}>
        <div className="flex items-center gap-2">
          <input
            type="text"
            data-testid="input-password"
            value={password}
            onChange={(e) => onPasswordChange(e.target.value)}
            placeholder={t.passwordPlaceholder}
            spellCheck={false}
            autoComplete="off"
            aria-label={t.genTitle}
            className="w-full bg-transparent font-mono text-[15px] font-semibold tracking-wide text-zinc-100 outline-none placeholder:text-zinc-600"
          />
          <button
            type="button"
            data-testid="btn-regen-inline"
            onClick={() => handleGenerate()}
            title={t.btnGenerate}
            className="shrink-0 rounded-lg border border-white/10 bg-[#16181e] p-1.5 text-zinc-300 transition hover:border-emerald-500/40 hover:text-emerald-300"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Quick weak password tester pills */}
        <div className="mt-2 flex items-center gap-1.5 border-t border-white/5 pt-2 text-[11px]">
          <span className="text-zinc-500">{t.quickTestLabel}</span>
          <button
            type="button"
            data-testid="chip-weak-123456"
            onClick={() => onPasswordChange('123456')}
            className="rounded-md border border-rose-500/30 bg-rose-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-rose-300 transition hover:bg-rose-500/20"
          >
            123456
          </button>
          <button
            type="button"
            data-testid="chip-weak-istanbul"
            onClick={() => onPasswordChange('istanbul1990')}
            className="rounded-md border border-rose-500/30 bg-rose-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-rose-300 transition hover:bg-rose-500/20"
          >
            istanbul1990
          </button>
        </div>
      </div>

      {/* Strength Meter & Crack-Time Metrics */}
      <div className="rounded-xl border border-white/10 bg-[#16181e]/90 p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] font-semibold tracking-wider text-zinc-400">
            {t.strengthLabel}
          </span>
          <span
            data-testid="strength-tier"
            className={`rounded-full border px-2 py-0.5 font-mono text-[11px] font-bold ${tierMeta.badgeBg}`}
          >
            {tierMeta.label}
          </span>
        </div>

        {/* 4-segment meter */}
        <div className="mt-2 grid grid-cols-4 gap-1.5">
          {[1, 2, 3, 4].map((seg) => (
            <div
              key={seg}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                seg <= tierMeta.bars ? tierMeta.barColor : 'bg-zinc-800'
              }`}
            />
          ))}
        </div>

        {/* Monospace Telemetry Grid */}
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <div className="rounded-lg border border-white/5 bg-[#09090b] px-2.5 py-2">
            <div className="font-mono text-[10px] text-zinc-500">{t.entropyLabel}</div>
            <div
              data-testid="metric-entropy"
              className={`mt-0.5 font-mono text-base font-bold ${tierMeta.textColor}`}
            >
              {analysis.entropyBits.toFixed(1)} bit
            </div>
          </div>
          <div className="rounded-lg border border-white/5 bg-[#09090b] px-2.5 py-2">
            <div className="font-mono text-[10px] text-zinc-500">{t.crackTimeLabel}</div>
            <div
              data-testid="metric-crack-time"
              className={`mt-0.5 truncate font-mono text-sm font-bold ${tierMeta.textColor}`}
            >
              {analysis.crackTimeLabel[lang]}
            </div>
          </div>
        </div>

        {/* Contextual Security Advisory */}
        <div
          data-testid="strength-advisory"
          className={`mt-2.5 flex items-start gap-2 rounded-lg border px-2.5 py-2 text-[11px] leading-snug ${
            primaryWarning
              ? 'border-rose-500/35 bg-rose-500/10 text-rose-200'
              : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
          }`}
        >
          {primaryWarning ? (
            analysis.tier === 'weak' ? (
              <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
            ) : (
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
            )
          ) : (
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
          )}
          <span>{primaryWarning ?? t.safeBanner}</span>
        </div>
      </div>

      {/* Mode-specific Controls */}
      <div className="rounded-xl border border-white/10 bg-[#16181e]/75 p-3">
        {mode === 'random' ? (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-zinc-300">{t.lengthLabel}</span>
              <span
                data-testid="length-value"
                className="rounded-md bg-[#09090b] px-2 py-0.5 font-mono text-xs font-bold text-emerald-300"
              >
                {randomOpts.length}
              </span>
            </div>
            <input
              type="range"
              data-testid="slider-length"
              min={8}
              max={64}
              value={randomOpts.length}
              onChange={(e) => updateRandom({ length: Number(e.target.value) })}
              className="h-1.5 w-full cursor-pointer rounded-lg bg-zinc-800"
            />
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['uppercase', t.optUpper],
                  ['lowercase', t.optLower],
                  ['numbers', t.optNumbers],
                  ['symbols', t.optSymbols],
                  ['excludeAmbiguous', t.optNoAmbiguous],
                ] as const
              ).map(([key, label]) => {
                const active = randomOpts[key];
                return (
                  <button
                    key={key}
                    type="button"
                    data-testid={`toggle-${key}`}
                    aria-pressed={active}
                    onClick={() => updateRandom({ [key]: !active })}
                    className={`rounded-lg border px-2 py-1 font-mono text-[11px] font-semibold transition ${
                      active
                        ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-300'
                        : 'border-white/10 bg-[#09090b] text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-zinc-300">{t.wordCountLabel}</span>
              <span
                data-testid="words-value"
                className="rounded-md bg-[#09090b] px-2 py-0.5 font-mono text-xs font-bold text-emerald-300"
              >
                {phraseOpts.wordCount}
              </span>
            </div>
            <input
              type="range"
              data-testid="slider-words"
              min={3}
              max={6}
              value={phraseOpts.wordCount}
              onChange={(e) => updatePhrase({ wordCount: Number(e.target.value) })}
              className="h-1.5 w-full cursor-pointer rounded-lg bg-zinc-800"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                <span className="mr-1 text-[11px] text-zinc-400">{t.separatorLabel}:</span>
                {(['-', '.', '_'] as const).map((sep) => (
                  <button
                    key={sep}
                    type="button"
                    onClick={() => updatePhrase({ separator: sep })}
                    className={`h-6 w-6 rounded-md border font-mono text-xs font-bold transition ${
                      phraseOpts.separator === sep
                        ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-300'
                        : 'border-white/10 bg-[#09090b] text-zinc-400'
                    }`}
                  >
                    {sep}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => updatePhrase({ includeNumbers: !phraseOpts.includeNumbers })}
                  className={`rounded-lg border px-2 py-1 text-[11px] font-semibold transition ${
                    phraseOpts.includeNumbers
                      ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-300'
                      : 'border-white/10 bg-[#09090b] text-zinc-400'
                  }`}
                >
                  {t.optAddNumbers}
                </button>
                <button
                  type="button"
                  onClick={() => updatePhrase({ capitalize: !phraseOpts.capitalize })}
                  className={`rounded-lg border px-2 py-1 text-[11px] font-semibold transition ${
                    phraseOpts.capitalize
                      ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-300'
                      : 'border-white/10 bg-[#09090b] text-zinc-400'
                  }`}
                >
                  {t.optCapitalize}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Primary Action Buttons */}
      <div className="mt-auto grid grid-cols-3 gap-2">
        <button
          type="button"
          data-testid="btn-generate"
          onClick={() => handleGenerate()}
          className="flex items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-[#16181e] py-2 text-xs font-semibold text-zinc-100 transition hover:border-emerald-500/40 hover:bg-[#1c1f27]"
        >
          <RefreshCw className="h-3.5 w-3.5 text-emerald-400" />
          <span>{t.btnGenerate}</span>
        </button>

        <button
          type="button"
          data-testid="btn-copy-password"
          onClick={handleCopy}
          className="flex items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-[#16181e] py-2 text-xs font-semibold text-zinc-100 transition hover:border-emerald-500/40 hover:bg-[#1c1f27]"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-emerald-400" />
          ) : (
            <Copy className="h-3.5 w-3.5 text-zinc-300" />
          )}
          <span>{copied ? t.btnCopied : t.btnCopy}</span>
        </button>

        <button
          type="button"
          data-testid="btn-save-to-vault"
          onClick={() => onSaveToVault(password)}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 py-2 text-xs font-bold text-[#05140e] transition hover:bg-emerald-400"
        >
          <PlusCircle className="h-3.5 w-3.5" />
          <span>{t.btnSaveToVault}</span>
        </button>
      </div>
    </section>
  );
}
