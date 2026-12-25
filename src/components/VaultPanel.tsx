import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Check,
  Code2,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileKey2,
  IdCard,
  Landmark,
  Lock,
  LockOpen,
  Plus,
  ShieldAlert,
  Sparkles,
  Trash2,
  Upload,
  Wifi,
} from 'lucide-react';
import type { Dict } from '../i18n';
import {
  bytesToHexPreview,
  DEMO_MASTER_PASSPHRASE,
  type EncryptedVaultFile,
  type VaultCategory,
  type VaultEntry,
} from '../utils/vaultCrypto';

interface VaultPanelProps {
  t: Dict;
  isUnlocked: boolean;
  isDemoVault: boolean;
  isEncrypting: boolean;
  entries: VaultEntry[];
  encryptedVault: EncryptedVaultFile | null;
  vaultError: string | null;
  toast: string | null;
  composerOpen: boolean;
  draftSecret: string;
  onOpenComposer: (secret?: string) => void;
  onCloseComposer: () => void;
  onUnlockOrCreate: (passphrase: string) => Promise<void>;
  onLock: () => void;
  onAddEntry: (entry: Omit<VaultEntry, 'id' | 'createdAt'>) => Promise<void>;
  onDeleteEntry: (id: string) => Promise<void>;
  onExportVault: () => void;
  onImportVaultFile: (jsonText: string) => void;
  onOpenDemo: () => void;
}

const CATEGORY_ICON: Record<VaultCategory, typeof Wifi> = {
  wifi: Wifi,
  identity: IdCard,
  finance: Landmark,
  developer: Code2,
  general: FileKey2,
};

const CATEGORY_STYLE: Record<VaultCategory, string> = {
  wifi: 'border-sky-500/35 bg-sky-500/12 text-sky-300',
  identity: 'border-rose-500/35 bg-rose-500/12 text-rose-300',
  finance: 'border-amber-500/35 bg-amber-500/12 text-amber-300',
  developer: 'border-emerald-500/35 bg-emerald-500/12 text-emerald-300',
  general: 'border-zinc-500/35 bg-zinc-500/15 text-zinc-300',
};

export function VaultPanel({
  t,
  isUnlocked,
  isDemoVault,
  isEncrypting,
  entries,
  encryptedVault,
  vaultError,
  toast,
  composerOpen,
  draftSecret,
  onOpenComposer,
  onCloseComposer,
  onUnlockOrCreate,
  onLock,
  onAddEntry,
  onDeleteEntry,
  onExportVault,
  onImportVaultFile,
  onOpenDemo,
}: VaultPanelProps) {
  const [masterPass, setMasterPass] = useState('');
  const [showMasterPass, setShowMasterPass] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // New entry composer state
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [secretInput, setSecretInput] = useState('');
  const [category, setCategory] = useState<VaultCategory>('general');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const effectiveSecret = secretInput || draftSecret;

  const categoryLabel = (cat: VaultCategory) => {
    switch (cat) {
      case 'wifi':
        return t.catWifi;
      case 'identity':
        return t.catIdentity;
      case 'finance':
        return t.catFinance;
      case 'developer':
        return t.catDeveloper;
      default:
        return t.catGeneral;
    }
  };

  const handleUnlockSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onUnlockOrCreate(masterPass);
    setMasterPass('');
  };

  const handleAddSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanSecret = effectiveSecret.trim();
    if (!cleanTitle || !cleanSecret) return;
    await onAddEntry({
      title: cleanTitle,
      usernameOrNote: note.trim() || '—',
      secret: cleanSecret,
      category,
    });
    setTitle('');
    setNote('');
    setSecretInput('');
    setCategory('general');
    onCloseComposer();
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportVaultFile(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyEntry = async (id: string, secret: string) => {
    try {
      await navigator.clipboard.writeText(secret);
    } catch {
      // Ignore clipboard permission errors in headless runs
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1500);
  };

  const cipherByteSize = encryptedVault
    ? new TextEncoder().encode(JSON.stringify(encryptedVault)).byteLength
    : 0;

  return (
    <section className="flex h-full min-h-0 flex-col gap-2.5 rounded-2xl border border-white/10 bg-[#111216] p-3.5 shadow-xl">
      {/* Hidden file input for .dervisvault.json import */}
      <input
        ref={fileInputRef}
        type="file"
        data-testid="input-import-vault"
        accept=".json,.dervisvault.json"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Panel Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
        <div className="flex items-center gap-2">
          <div
            className={`flex h-7 w-7 items-center justify-center rounded-lg border ${
              isUnlocked
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-400'
                : 'border-rose-500/40 bg-rose-500/15 text-rose-400'
            }`}
          >
            {isUnlocked ? <LockOpen className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold tracking-tight text-zinc-100">{t.vaultTitle}</h2>
              <span
                data-testid="vault-status"
                className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold ${
                  isUnlocked
                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                    : 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                }`}
              >
                {isUnlocked
                  ? `${t.vaultStatusUnlocked} · ${entries.length} ${t.vaultEntriesUnit}`
                  : t.vaultStatusLocked}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            data-testid="btn-import-vault"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#16181e] px-2 py-1 text-[11px] font-semibold text-zinc-300 transition hover:border-white/25 hover:text-zinc-100"
          >
            <Upload className="h-3 w-3" />
            <span>{t.importVaultBtn}</span>
          </button>

          {isUnlocked && (
            <>
              <button
                type="button"
                data-testid="btn-add-entry"
                onClick={() => (composerOpen ? onCloseComposer() : onOpenComposer())}
                className="flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2 py-1 text-[11px] font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
              >
                <Plus className="h-3 w-3" />
                <span>{t.btnAddEntry}</span>
              </button>

              <button
                type="button"
                data-testid="btn-export-vault"
                disabled={!encryptedVault}
                onClick={onExportVault}
                className="flex items-center gap-1 rounded-lg border border-emerald-500/35 bg-[#16181e] px-2 py-1 text-[11px] font-semibold text-emerald-300 transition hover:bg-emerald-500/15 disabled:opacity-40"
              >
                <Download className="h-3 w-3" />
                <span>.json</span>
              </button>

              <button
                type="button"
                data-testid="btn-lock-vault"
                onClick={onLock}
                className="flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/15 px-2 py-1 text-[11px] font-semibold text-rose-300 transition hover:bg-rose-500/25"
              >
                <Lock className="h-3 w-3" />
                <span>{t.btnLock}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Transient Toast Banner */}
      {toast && (
        <div
          data-testid="vault-toast"
          className="flex items-center gap-2 rounded-lg border border-emerald-500/35 bg-emerald-500/12 px-2.5 py-1.5 font-mono text-[11px] text-emerald-200"
        >
          <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
          <span className="truncate">{toast}</span>
        </div>
      )}

      {/* Main Vault Body */}
      {!isUnlocked ? (
        <div className="flex flex-1 min-h-0 flex-col items-center justify-center rounded-xl border border-white/10 bg-[#09090b]/85 p-5 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-500/35 bg-rose-500/12 text-rose-400 shadow-[0_0_24px_rgba(244,63,94,0.16)]">
            <Lock className="h-5 w-5" />
          </div>

          <h3 className="mt-3 text-base font-bold text-zinc-100">
            {encryptedVault ? t.lockedWithBlobHeadline : t.lockedHeadline}
          </h3>
          <p className="mt-1 max-w-md text-xs leading-relaxed text-zinc-400">
            {encryptedVault ? t.lockedWithBlobSubtext : t.lockedSubtext}
          </p>

          <form onSubmit={handleUnlockSubmit} className="mt-4 w-full max-w-sm space-y-2.5 text-left">
            <label className="block font-mono text-[10px] font-semibold tracking-wider text-zinc-400">
              {t.masterPassLabel}
            </label>
            <div className="flex items-center gap-1.5 rounded-xl border border-white/12 bg-[#111216] px-3 py-2 focus-within:border-emerald-500/50">
              <input
                type={showMasterPass ? 'text' : 'password'}
                data-testid="input-master-pass"
                value={masterPass}
                onChange={(e) => setMasterPass(e.target.value)}
                placeholder={t.masterPassPlaceholder}
                className="w-full bg-transparent font-mono text-xs text-zinc-100 outline-none placeholder:text-zinc-600"
              />
              <button
                type="button"
                onClick={() => setShowMasterPass((v) => !v)}
                className="text-zinc-400 hover:text-zinc-200"
                aria-label="Toggle master passphrase visibility"
              >
                {showMasterPass ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              </button>
            </div>

            {vaultError && (
              <div
                data-testid="vault-error"
                className="flex items-start gap-2 rounded-lg border border-rose-500/45 bg-rose-500/15 px-2.5 py-2 text-[11px] font-medium text-rose-200"
              >
                <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                <span>{vaultError}</span>
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="submit"
                data-testid="btn-unlock-vault"
                disabled={isEncrypting}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-500 py-2 text-xs font-bold text-[#05140e] transition hover:bg-emerald-400 disabled:opacity-50"
              >
                <LockOpen className="h-3.5 w-3.5" />
                <span>{encryptedVault ? t.btnUnlock : t.btnCreateVault}</span>
              </button>

              {!encryptedVault && (
                <button
                  type="button"
                  data-testid="btn-vault-demo"
                  onClick={onOpenDemo}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/25"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{t.demoBtn}</span>
                </button>
              )}
            </div>

            {isDemoVault && encryptedVault && (
              <div className="flex items-center justify-between rounded-lg border border-white/10 bg-[#16181e] px-2.5 py-1.5 font-mono text-[11px] text-zinc-400">
                <span>{t.demoHintTitle}</span>
                <button
                  type="button"
                  data-testid="btn-fill-demo-pass"
                  onClick={() => setMasterPass(DEMO_MASTER_PASSPHRASE)}
                  className="font-semibold text-emerald-300 underline decoration-emerald-500/40 underline-offset-2 hover:text-emerald-200"
                >
                  {DEMO_MASTER_PASSPHRASE}
                </button>
              </div>
            )}
          </form>
        </div>
      ) : (
        <div className="flex flex-1 min-h-0 flex-col gap-2 overflow-hidden">
          {/* Demo Passphrase Info Strip */}
          {isDemoVault && (
            <div className="flex shrink-0 items-center justify-between rounded-lg border border-emerald-500/25 bg-emerald-500/8 px-2.5 py-1.5 font-mono text-[11px] text-zinc-300">
              <span>{t.demoHintTitle}</span>
              <span className="font-semibold text-emerald-300">{DEMO_MASTER_PASSPHRASE}</span>
            </div>
          )}

          {/* Inline Add Entry Composer */}
          {composerOpen && (
            <form
              data-testid="form-add-entry"
              onSubmit={handleAddSubmit}
              className="shrink-0 space-y-2 rounded-xl border border-emerald-500/35 bg-[#16181e] p-2.5"
            >
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  data-testid="input-entry-title"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t.fieldTitle}
                  className="rounded-lg border border-white/10 bg-[#09090b] px-2.5 py-1.5 text-xs text-zinc-100 outline-none focus:border-emerald-500/50"
                />
                <select
                  data-testid="select-entry-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as VaultCategory)}
                  className="rounded-lg border border-white/10 bg-[#09090b] px-2.5 py-1.5 text-xs text-zinc-100 outline-none focus:border-emerald-500/50"
                >
                  <option value="general">{t.catGeneral}</option>
                  <option value="wifi">{t.catWifi}</option>
                  <option value="identity">{t.catIdentity}</option>
                  <option value="finance">{t.catFinance}</option>
                  <option value="developer">{t.catDeveloper}</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  data-testid="input-entry-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={t.fieldNote}
                  className="rounded-lg border border-white/10 bg-[#09090b] px-2.5 py-1.5 text-xs text-zinc-100 outline-none focus:border-emerald-500/50"
                />
                <input
                  type="text"
                  data-testid="input-entry-secret"
                  required
                  value={effectiveSecret}
                  onChange={(e) => setSecretInput(e.target.value)}
                  placeholder={t.fieldSecret}
                  className="rounded-lg border border-white/10 bg-[#09090b] px-2.5 py-1.5 font-mono text-xs text-emerald-300 outline-none focus:border-emerald-500/50"
                />
              </div>

              <div className="flex justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setSecretInput('');
                    onCloseComposer();
                  }}
                  className="rounded-lg border border-white/10 px-2.5 py-1 text-[11px] font-semibold text-zinc-400 hover:text-zinc-200"
                >
                  {t.btnCancel}
                </button>
                <button
                  type="submit"
                  data-testid="btn-submit-entry"
                  className="rounded-lg bg-emerald-500 px-3 py-1 text-[11px] font-bold text-[#05140e] hover:bg-emerald-400"
                >
                  {t.btnSaveEntry}
                </button>
              </div>
            </form>
          )}

          {/* Vault Entries List */}
          <div className="flex-1 min-h-0 space-y-2 overflow-y-auto pr-1">
            {entries.length === 0 ? (
              <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-white/10 p-6 text-center text-xs text-zinc-500">
                {t.emptyVault}
              </div>
            ) : (
              entries.map((entry) => {
                const Icon = CATEGORY_ICON[entry.category] ?? FileKey2;
                const isRevealed = Boolean(revealedIds[entry.id]);
                const isCopied = copiedId === entry.id;

                return (
                  <div
                    key={entry.id}
                    data-testid="vault-entry-card"
                    className="rounded-xl border border-white/10 bg-[#16181e]/90 p-2.5 transition hover:border-white/20"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${CATEGORY_STYLE[entry.category]}`}
                          >
                            <Icon className="h-3 w-3" />
                            <span>{categoryLabel(entry.category)}</span>
                          </span>
                          <span className="truncate text-xs font-bold text-zinc-100">
                            {entry.title}
                          </span>
                        </div>
                        <div className="mt-1 truncate text-[11px] text-zinc-400">
                          {entry.usernameOrNote}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          data-testid={`btn-reveal-${entry.id}`}
                          onClick={() => toggleReveal(entry.id)}
                          title={isRevealed ? t.hideSecret : t.revealSecret}
                          className="rounded-lg border border-white/10 bg-[#09090b] p-1.5 text-zinc-300 transition hover:border-emerald-500/40 hover:text-emerald-300"
                        >
                          {isRevealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        </button>
                        <button
                          type="button"
                          data-testid={`btn-copy-${entry.id}`}
                          onClick={() => handleCopyEntry(entry.id, entry.secret)}
                          title={t.copySecret}
                          className="rounded-lg border border-white/10 bg-[#09090b] p-1.5 text-zinc-300 transition hover:border-emerald-500/40 hover:text-emerald-300"
                        >
                          {isCopied ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          data-testid={`btn-delete-${entry.id}`}
                          onClick={() => onDeleteEntry(entry.id)}
                          title={t.deleteEntry}
                          className="rounded-lg border border-white/10 bg-[#09090b] p-1.5 text-zinc-400 transition hover:border-rose-500/40 hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div
                      data-testid={`secret-val-${entry.id}`}
                      className="mt-2 truncate rounded-lg border border-white/5 bg-[#09090b] px-2.5 py-1.5 font-mono text-xs tracking-wider text-emerald-300"
                    >
                      {isRevealed ? entry.secret : '••••••••••••••••••••••••'}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Live AES-256-GCM Ciphertext Telemetry Strip */}
      <div
        data-testid="cipher-preview"
        className="shrink-0 rounded-xl border border-white/10 bg-[#09090b] px-3 py-2 font-mono text-[10px]"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-semibold tracking-wider text-zinc-400">{t.cipherPreviewTitle}</span>
          <span className="text-emerald-400">
            {isEncrypting
              ? t.cipherEncrypting
              : encryptedVault
                ? `${t.cipherReady} · ${cipherByteSize} ${t.cipherBytesUnit}`
                : 'AES-256-GCM · IDLE'}
          </span>
        </div>
        <div className="mt-1 truncate text-zinc-500">
          {encryptedVault ? (
            <>
              <span className="text-rose-400">SALT:</span>
              <span className="text-zinc-300">{bytesToHexPreview(encryptedVault.salt, 6)}</span>
              <span className="mx-1.5 text-zinc-700">|</span>
              <span className="text-amber-400">IV:</span>
              <span className="text-zinc-300">{bytesToHexPreview(encryptedVault.iv, 6)}</span>
              <span className="mx-1.5 text-zinc-700">|</span>
              <span className="text-emerald-400">CT:</span>
              <span className="text-zinc-400">{encryptedVault.ciphertext.slice(0, 56)}…</span>
            </>
          ) : (
            <span>PBKDF2-SHA256 (310,000 iter, 16B salt) + AES-256-GCM (12B IV + 128-bit AuthTag)</span>
          )}
        </div>
      </div>
    </section>
  );
}
