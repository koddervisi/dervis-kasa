export type Lang = 'tr' | 'en';

export interface Dict {
  appName: string;
  appSubtitle: string;
  privacyBadge: string;
  demoBtn: string;
  exportVaultBtn: string;
  importVaultBtn: string;

  // Generator panel
  genTitle: string;
  genSubtitle: string;
  modeRandom: string;
  modePassphrase: string;
  passwordPlaceholder: string;
  quickTestLabel: string;
  lengthLabel: string;
  wordCountLabel: string;
  separatorLabel: string;
  optUpper: string;
  optLower: string;
  optNumbers: string;
  optSymbols: string;
  optNoAmbiguous: string;
  optAddNumbers: string;
  optCapitalize: string;
  btnGenerate: string;
  btnCopy: string;
  btnCopied: string;
  btnSaveToVault: string;

  // Strength metrics
  entropyLabel: string;
  crackTimeLabel: string;
  strengthLabel: string;
  tierWeak: string;
  tierFair: string;
  tierStrong: string;
  tierUnbreakable: string;
  warnCommon: string;
  warnCityYear: string;
  warnSequential: string;
  warnRepeated: string;
  warnShort: string;
  safeBanner: string;

  // Vault panel
  vaultTitle: string;
  vaultStatusLocked: string;
  vaultStatusUnlocked: string;
  vaultEntriesUnit: string;
  btnLock: string;
  btnAddEntry: string;
  btnCancel: string;
  btnSaveEntry: string;
  masterPassLabel: string;
  masterPassPlaceholder: string;
  btnUnlock: string;
  btnCreateVault: string;
  demoHintTitle: string;
  demoHintPass: string;
  lockedHeadline: string;
  lockedSubtext: string;
  lockedWithBlobHeadline: string;
  lockedWithBlobSubtext: string;
  errWrongPass: string;
  errShortPass: string;
  errInvalidFile: string;

  // Entry form & cards
  fieldTitle: string;
  fieldNote: string;
  fieldSecret: string;
  fieldCategory: string;
  catWifi: string;
  catIdentity: string;
  catFinance: string;
  catDeveloper: string;
  catGeneral: string;
  revealSecret: string;
  hideSecret: string;
  copySecret: string;
  deleteEntry: string;
  emptyVault: string;

  // Live AES-256-GCM telemetry
  cipherPreviewTitle: string;
  cipherEncrypting: string;
  cipherReady: string;
  cipherBytesUnit: string;
  savedToast: string;
  importedToast: string;
}

export const I18N: Record<Lang, Dict> = {
  tr: {
    appName: 'Derviş Kasa',
    appSubtitle: 'Kırılamaz Şifre & AES-256-GCM Çevrimdışı Kasa',
    privacyBadge: '0 Byte Sunucu · %100 Tarayıcı',
    demoBtn: 'Örnek Kasa Aç',
    exportVaultBtn: '.dervisvault İndir',
    importVaultBtn: 'Yükle',

    genTitle: 'Şifre & Parola Üretici',
    genSubtitle: 'Kriptografik rastgelelik (Web Crypto CSPRNG) + canlı kırılma süresi testi',
    modeRandom: 'Rastgele Şifre',
    modePassphrase: 'Hatırlanabilir Parola',
    passwordPlaceholder: 'Şifre üret veya zayıf bir şifre yazıp test et...',
    quickTestLabel: 'Zayıf test:',
    lengthLabel: 'Uzunluk',
    wordCountLabel: 'Kelime Sayısı',
    separatorLabel: 'Ayıraç',
    optUpper: 'A-Z',
    optLower: 'a-z',
    optNumbers: '0-9',
    optSymbols: '!@#',
    optNoAmbiguous: 'Benzer Yok (0O1l)',
    optAddNumbers: 'Sayı Ekle',
    optCapitalize: 'Baş Harf Büyük',
    btnGenerate: 'Yeni Üret',
    btnCopy: 'Kopyala',
    btnCopied: 'Kopyalandı',
    btnSaveToVault: 'Kasaya Kaydet',

    entropyLabel: 'ENTROPİ',
    crackTimeLabel: 'GPU KIRILMA (100B/sn)',
    strengthLabel: 'GÜVENLİK',
    tierWeak: 'Zayıf',
    tierFair: 'Orta',
    tierStrong: 'Güçlü',
    tierUnbreakable: 'Kırılamaz',
    warnCommon: 'Sızdırılmış en yaygın şifre listesinde! Saniyeler içinde kırılır.',
    warnCityYear: 'Şehir/isim + yıl kalıbı sözlük saldırısıyla anında kırılır.',
    warnSequential: 'Ardışık klavye/rakam dizisi tespit edildi — entropi düştü.',
    warnRepeated: 'Tekrarlayan karakterler şifreyi zayıflatıyor.',
    warnShort: '10 karakterden kısa şifreler kaba kuvvete karşı savunmasızdır.',
    safeBanner: 'Web Crypto CSPRNG ile üretildi — çevrimdışı GPU çiftliklerine dirençli.',

    vaultTitle: 'AES-256-GCM Çevrimdışı Kasa',
    vaultStatusLocked: 'KİLİTLİ',
    vaultStatusUnlocked: 'AÇIK · AES-256-GCM',
    vaultEntriesUnit: 'kayıt',
    btnLock: 'Kilitle',
    btnAddEntry: 'Yeni Kayıt',
    btnCancel: 'Vazgeç',
    btnSaveEntry: 'Şifrele & Ekle',
    masterPassLabel: 'Ana Parola (PBKDF2 310.000 tur)',
    masterPassPlaceholder: 'Ana parolanızı girin...',
    btnUnlock: 'Kilidi Aç',
    btnCreateVault: 'Yeni Kasa Oluştur',
    demoHintTitle: 'Demo Ana Parolası:',
    demoHintPass: 'dervis-kasa-2026',
    lockedHeadline: 'Şifrelerin Cihazında AES-256-GCM ile Kilitlenir',
    lockedSubtext: 'Bulut yok, hesap yok. Tek bir ana parola ile şifrele, .dervisvault.json dosyanı sakla.',
    lockedWithBlobHeadline: 'Kasa AES-256-GCM ile Kilitlendi',
    lockedWithBlobSubtext: 'Veriler yalnızca şifreli ciphertext olarak bellekte tutulur. Açmak için ana parolayı gir.',
    errWrongPass: 'Hatalı ana parola! AES-256-GCM doğrulama etiketi (AuthTag) reddetti.',
    errShortPass: 'Ana parola en az 4 karakter olmalıdır.',
    errInvalidFile: 'Geçersiz veya bozuk .dervisvault.json dosyası.',

    fieldTitle: 'Başlık (örn. Ev Wi-Fi)',
    fieldNote: 'Kullanıcı adı veya not',
    fieldSecret: 'Şifre / Gizli Değer',
    fieldCategory: 'Kategori',
    catWifi: 'Wi-Fi',
    catIdentity: 'Kimlik',
    catFinance: 'Finans',
    catDeveloper: 'Geliştirici',
    catGeneral: 'Genel',
    revealSecret: 'Göster',
    hideSecret: 'Gizle',
    copySecret: 'Kopyala',
    deleteEntry: 'Sil',
    emptyVault: 'Henüz kayıt yok. Soldan şifre üretip "Kasaya Kaydet" butonuna tıkla.',

    cipherPreviewTitle: 'CANLI AES-256-GCM ŞİFRELİ ÇIKTI',
    cipherEncrypting: 'PBKDF2-SHA256 (310k) türetiliyor...',
    cipherReady: 'PBKDF2-SHA256 · 310k',
    cipherBytesUnit: 'byte',
    savedToast: 'Kasaya eklendi & AES-256-GCM ile yeniden şifrelendi',
    importedToast: 'Şifreli kasa dosyası yüklendi — açmak için ana parolayı gir',
  },
  en: {
    appName: 'Dervis Vault',
    appSubtitle: 'Unbreakable Password & AES-256-GCM Offline Vault',
    privacyBadge: '0 Bytes Server · 100% Local',
    demoBtn: 'Open Demo Vault',
    exportVaultBtn: 'Export .dervisvault',
    importVaultBtn: 'Import',

    genTitle: 'Password & Passphrase Lab',
    genSubtitle: 'Web Crypto CSPRNG generation + live GPU crack-time analyzer',
    modeRandom: 'Random Password',
    modePassphrase: 'Memorable Passphrase',
    passwordPlaceholder: 'Generate a password or type a weak one to test...',
    quickTestLabel: 'Test weak:',
    lengthLabel: 'Length',
    wordCountLabel: 'Word Count',
    separatorLabel: 'Separator',
    optUpper: 'A-Z',
    optLower: 'a-z',
    optNumbers: '0-9',
    optSymbols: '!@#',
    optNoAmbiguous: 'No Ambiguous (0O1l)',
    optAddNumbers: 'Add Digits',
    optCapitalize: 'Capitalize',
    btnGenerate: 'Generate',
    btnCopy: 'Copy',
    btnCopied: 'Copied',
    btnSaveToVault: 'Save to Vault',

    entropyLabel: 'ENTROPY',
    crackTimeLabel: 'GPU CRACK (100B/s)',
    strengthLabel: 'STRENGTH',
    tierWeak: 'Weak',
    tierFair: 'Fair',
    tierStrong: 'Strong',
    tierUnbreakable: 'Unbreakable',
    warnCommon: 'Found in common leaked password lists! Cracked in seconds.',
    warnCityYear: 'Predictable word + year pattern — broken instantly by dictionary attacks.',
    warnSequential: 'Sequential keyboard or digit run detected — reduced entropy.',
    warnRepeated: 'Repeated characters weaken brute-force resistance.',
    warnShort: 'Passwords under 10 characters are vulnerable to offline brute-force.',
    safeBanner: 'Generated via Web Crypto CSPRNG — resistant to offline GPU clusters.',

    vaultTitle: 'AES-256-GCM Offline Vault',
    vaultStatusLocked: 'LOCKED',
    vaultStatusUnlocked: 'UNLOCKED · AES-256-GCM',
    vaultEntriesUnit: 'items',
    btnLock: 'Lock',
    btnAddEntry: 'Add Item',
    btnCancel: 'Cancel',
    btnSaveEntry: 'Encrypt & Add',
    masterPassLabel: 'Master Passphrase (PBKDF2 310,000 iter)',
    masterPassPlaceholder: 'Enter master passphrase...',
    btnUnlock: 'Unlock Vault',
    btnCreateVault: 'Create New Vault',
    demoHintTitle: 'Demo Master Passphrase:',
    demoHintPass: 'dervis-kasa-2026',
    lockedHeadline: 'Secrets Locked Locally with AES-256-GCM',
    lockedSubtext: 'Zero cloud, zero accounts. Encrypt with one master key and export your .dervisvault.json file.',
    lockedWithBlobHeadline: 'Vault Locked with AES-256-GCM',
    lockedWithBlobSubtext: 'Plaintext cleared from view. Enter your master passphrase to verify GCM AuthTag and unlock.',
    errWrongPass: 'Wrong master passphrase! AES-256-GCM authentication tag rejected.',
    errShortPass: 'Master passphrase must be at least 4 characters.',
    errInvalidFile: 'Invalid or corrupted .dervisvault.json file.',

    fieldTitle: 'Title (e.g. Home Wi-Fi)',
    fieldNote: 'Username or note',
    fieldSecret: 'Password / Secret',
    fieldCategory: 'Category',
    catWifi: 'Wi-Fi',
    catIdentity: 'Identity',
    catFinance: 'Finance',
    catDeveloper: 'Developer',
    catGeneral: 'General',
    revealSecret: 'Reveal',
    hideSecret: 'Hide',
    copySecret: 'Copy',
    deleteEntry: 'Delete',
    emptyVault: 'No entries yet. Generate a password on the left and click "Save to Vault".',

    cipherPreviewTitle: 'LIVE AES-256-GCM CIPHERTEXT TELEMETRY',
    cipherEncrypting: 'Deriving PBKDF2-SHA256 (310k)...',
    cipherReady: 'PBKDF2-SHA256 · 310k',
    cipherBytesUnit: 'bytes',
    savedToast: 'Added to vault & re-encrypted with AES-256-GCM',
    importedToast: 'Encrypted vault imported — enter master passphrase to unlock',
  },
};

const STORAGE_KEY = 'dervis-kasa-lang';

export function detectInitialLang(): Lang {
  if (typeof window === 'undefined') return 'tr';
  const params = new URLSearchParams(window.location.search);
  const urlLang = params.get('lang');
  if (urlLang === 'en' || urlLang === 'tr') return urlLang;
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (saved === 'en' || saved === 'tr') return saved;
  return 'tr';
}

export function persistLang(lang: Lang): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, lang);
  const url = new URL(window.location.href);
  url.searchParams.set('lang', lang);
  window.history.replaceState({}, '', url.toString());
  document.documentElement.lang = lang;
}
