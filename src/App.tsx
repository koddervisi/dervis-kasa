import { useCallback, useEffect, useState } from 'react';
import { GeneratorPanel } from './components/GeneratorPanel';
import { TopBar } from './components/TopBar';
import { VaultPanel } from './components/VaultPanel';
import { detectInitialLang, I18N, persistLang, type Lang } from './i18n';
import { generateRandomPassword } from './utils/passwordEngine';
import {
  createDemoEntries,
  decryptVault,
  DEMO_MASTER_PASSPHRASE,
  encryptVault,
  validateVaultFile,
  VaultCryptoError,
  type EncryptedVaultFile,
  type VaultEntry,
} from './utils/vaultCrypto';

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectInitialLang());
  const t = I18N[lang];

  const [password, setPassword] = useState<string>(() =>
    generateRandomPassword({
      length: 20,
      uppercase: true,
      lowercase: true,
      numbers: true,
      symbols: true,
      excludeAmbiguous: false,
    }),
  );

  // Vault state (100% in-memory, 0 bytes sent anywhere)
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [isDemoVault, setIsDemoVault] = useState(false);
  const [isEncrypting, setIsEncrypting] = useState(false);
  const [masterPassphrase, setMasterPassphrase] = useState('');
  const [entries, setEntries] = useState<VaultEntry[]>([]);
  const [encryptedVault, setEncryptedVault] = useState<EncryptedVaultFile | null>(null);
  const [vaultError, setVaultError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);
  const [draftSecret, setDraftSecret] = useState('');

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title =
      lang === 'tr'
        ? 'Derviş Kasa — Kırılamaz Şifre Üretici & AES-256-GCM Çevrimdışı Kasa'
        : 'Dervis Vault — Unbreakable Password Generator & AES-256-GCM Offline Vault';
  }, [lang]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3000);
  }, []);

  const handleLangChange = (next: Lang) => {
    setLang(next);
    persistLang(next);
  };

  const reEncrypt = useCallback(async (nextEntries: VaultEntry[], passphrase: string) => {
    setIsEncrypting(true);
    try {
      const sealed = await encryptVault(nextEntries, passphrase);
      setEncryptedVault(sealed);
      return sealed;
    } finally {
      setIsEncrypting(false);
    }
  }, []);

  const handleOpenDemo = useCallback(async () => {
    setVaultError(null);
    const demoEntries = createDemoEntries(lang);
    setEntries(demoEntries);
    setMasterPassphrase(DEMO_MASTER_PASSPHRASE);
    setIsDemoVault(true);
    setIsUnlocked(true);
    setComposerOpen(false);
    await reEncrypt(demoEntries, DEMO_MASTER_PASSPHRASE);
  }, [lang, reEncrypt]);

  const handleUnlockOrCreate = useCallback(
    async (inputPass: string) => {
      setVaultError(null);
      if (inputPass.length < 4) {
        setVaultError(t.errShortPass);
        return;
      }

      if (encryptedVault) {
        setIsEncrypting(true);
        try {
          const decrypted = await decryptVault(encryptedVault, inputPass);
          setEntries(decrypted);
          setMasterPassphrase(inputPass);
          setIsUnlocked(true);
        } catch (err) {
          if (err instanceof VaultCryptoError && err.code === 'INVALID_PASSPHRASE') {
            setVaultError(t.errWrongPass);
          } else {
            setVaultError(t.errInvalidFile);
          }
        } finally {
          setIsEncrypting(false);
        }
      } else {
        setMasterPassphrase(inputPass);
        setEntries([]);
        setIsDemoVault(false);
        setIsUnlocked(true);
        await reEncrypt([], inputPass);
      }
    },
    [encryptedVault, reEncrypt, t.errInvalidFile, t.errShortPass, t.errWrongPass],
  );

  const handleLock = useCallback(() => {
    // Wipe plaintext entries & master passphrase from active state; keep only AES-256-GCM blob
    setEntries([]);
    setMasterPassphrase('');
    setIsUnlocked(false);
    setComposerOpen(false);
    setVaultError(null);
  }, []);

  const handleAddEntry = useCallback(
    async (entry: Omit<VaultEntry, 'id' | 'createdAt'>) => {
      if (!masterPassphrase) return;
      const created: VaultEntry = {
        ...entry,
        id: `entry-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date().toISOString(),
      };
      const next = [created, ...entries];
      setEntries(next);
      setDraftSecret('');
      await reEncrypt(next, masterPassphrase);
      showToast(t.savedToast);
    },
    [entries, masterPassphrase, reEncrypt, showToast, t.savedToast],
  );

  const handleDeleteEntry = useCallback(
    async (id: string) => {
      if (!masterPassphrase) return;
      const next = entries.filter((item) => item.id !== id);
      setEntries(next);
      await reEncrypt(next, masterPassphrase);
    },
    [entries, masterPassphrase, reEncrypt],
  );

  const handleSaveGeneratedToVault = useCallback(
    async (secret: string) => {
      if (!secret) return;
      if (!isUnlocked) {
        await handleOpenDemo();
      }
      setDraftSecret(secret);
      setComposerOpen(true);
    },
    [handleOpenDemo, isUnlocked],
  );

  const handleExportVault = useCallback(() => {
    if (!encryptedVault) return;
    const json = JSON.stringify(encryptedVault, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dervis-kasa.dervisvault.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, [encryptedVault]);

  const handleImportVaultFile = useCallback(
    (jsonText: string) => {
      setVaultError(null);
      try {
        const parsed = JSON.parse(jsonText);
        const valid = validateVaultFile(parsed);
        setEncryptedVault(valid);
        setEntries([]);
        setMasterPassphrase('');
        setIsUnlocked(false);
        setIsDemoVault(false);
        showToast(t.importedToast);
      } catch {
        setVaultError(t.errInvalidFile);
      }
    },
    [showToast, t.errInvalidFile, t.importedToast],
  );

  return (
    <div className="studio-grid-bg flex h-screen w-screen flex-col overflow-hidden text-zinc-100">
      <TopBar
        lang={lang}
        t={t}
        onLangChange={handleLangChange}
        onOpenDemo={handleOpenDemo}
        onExportVault={handleExportVault}
        canExport={Boolean(encryptedVault)}
      />

      <main className="mx-auto grid w-full max-w-[1200px] flex-1 min-h-0 grid-cols-12 gap-3 p-3">
        <div className="col-span-5 min-h-0">
          <GeneratorPanel
            lang={lang}
            t={t}
            password={password}
            onPasswordChange={setPassword}
            onSaveToVault={handleSaveGeneratedToVault}
          />
        </div>

        <div className="col-span-7 min-h-0">
          <VaultPanel
            t={t}
            isUnlocked={isUnlocked}
            isDemoVault={isDemoVault}
            isEncrypting={isEncrypting}
            entries={entries}
            encryptedVault={encryptedVault}
            vaultError={vaultError}
            toast={toast}
            composerOpen={composerOpen}
            draftSecret={draftSecret}
            onOpenComposer={(secret) => {
              if (secret) setDraftSecret(secret);
              setComposerOpen(true);
            }}
            onCloseComposer={() => {
              setComposerOpen(false);
              setDraftSecret('');
            }}
            onUnlockOrCreate={handleUnlockOrCreate}
            onLock={handleLock}
            onAddEntry={handleAddEntry}
            onDeleteEntry={handleDeleteEntry}
            onExportVault={handleExportVault}
            onImportVaultFile={handleImportVaultFile}
            onOpenDemo={handleOpenDemo}
          />
        </div>
      </main>
    </div>
  );
}
