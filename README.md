# Derviş Kasa — Kırılamaz Şifre Üretici & AES-256-GCM Çevrimdışı Kasa

![Derviş Kasa Kapak](assets/cover.png)

> **Canlı Kullan (Türkçe):** https://koddervisi.github.io/dervis-kasa/  
> **Live App (English):** https://koddervisi.github.io/dervis-kasa/?lang=en

Şifrelerini buluta yüklemeden, hesap açmadan ve **sunucuya tek bir byte bile göndermeden** kriptografik olarak güvenli şifre/parola üreten, gerçek zamanlı GPU kırılma süresini hesaplayan ve tüm gizli notlarını **PBKDF2-SHA256 (310.000 tur) + AES-256-GCM** ile cihazında kilitleyen **%100 tarayıcı içi, çift dilli (`TR` / `EN`) ve açık kaynak (0 TL)** güvenlik kasası.

---

## Türkçe — Neden Derviş Kasa?

- **0 Byte Sunucuya Gider:** Ne ürettiğin şifreler ne de kasa verilerin tarayıcından dışarı çıkar; tüm kriptografi tarayıcının yerleşik `Web Crypto API` (`crypto.subtle` + `crypto.getRandomValues`) motoruyla yerel olarak çalışır.
- **Kırılamaz Şifre & Türkçe/İngilizce Parola Üretici:**
  - Modulo yanlılığı olmayan reddetme örneklemeli (rejection sampling) CSPRNG rastgele şifre üretici (`8–64` karakter, `A-Z`, `a-z`, `0-9`, `!@#`, benzer karakterleri hariç tutma `0O1lI`).
  - Hatırlanabilir Diceware tarzı Türkçe ve İngilizce parola üretici (`kartal-74-zeytin-29-bulut`).
  - Canlı entropi (`bit`), güvenlik seviyesi (`Zayıf` / `Orta` / `Güçlü` / `Kırılamaz`) ve RTX 4090 GPU kümesi (`100 milyar tahmin/sn`) bazlı gerçekçi kırılma süresi tahmini — `123456` veya `istanbul1990` yazıp saniyeler içinde nasıl kırıldığını anında test edebilirsin.
- **Gerçek AES-256-GCM Çevrimdışı Kasa:**
  - OWASP uyumlu `PBKDF2-SHA256` (**310.000 iterasyon**, her kayıtta rastgele **16 byte salt**) + `AES-256-GCM` (rastgele **12 byte IV** + **128-bit kimlik doğrulama etiketi**).
  - Hatalı ana parola girildiğinde veya şifreli dosya tek bir bit değiştirildiğinde `AES-256-GCM AuthTag` doğrulaması anında reddeder.
  - Tek tıkla **Örnek Kasa Aç** ile Wi-Fi, e-Devlet yedek kodları, banka notu ve SSH parolasından oluşan canlı şifreli kasayı dene, canlı ciphertext/salt/IV çıktısını izle ve şifreli `.dervisvault.json` dosyanı indirip istediğin zaman geri yükle.

---

## English — Why Dervis Vault?

An open-source, **100% browser-only, 0-byte-server, bilingual (`TR` / `EN`) Unbreakable Password Generator, Crack-Time Analyzer, and AES-256-GCM Offline Encrypted Vault**.

- **0 Bytes Sent to Any Server:** Passwords and secrets never leave your device — powered strictly by native browser `Web Crypto API` (`crypto.subtle` + `crypto.getRandomValues`).
- **CSPRNG Password & Memorable Passphrase Lab:**
  - Unbiased rejection-sampling random passwords (`8–64` chars, uppercase/lowercase/numbers/symbols/no-ambiguous toggles) and Turkish/English Diceware passphrases (`falcon-83-quartz-47-prism`).
  - Live entropy (bits), strength rating (`Weak` / `Fair` / `Strong` / `Unbreakable`), and realistic offline GPU cluster crack-time estimates (`100B guesses/sec`) with built-in weak password tester.
- **Real AES-256-GCM Offline Vault:**
  - Uses `PBKDF2-SHA256` (**310,000 iterations**, fresh random **16-byte salt**) + `AES-256-GCM` (fresh random **12-byte IV** + **128-bit authentication tag**).
  - Rejects wrong master passphrases and tampered vault files immediately via GCM authentication tag verification.
  - One-click **Open Demo Vault**, live Salt/IV/Ciphertext telemetry, add/reveal/copy/lock/unlock flow, and portable encrypted `.dervisvault.json` export & import.

---

## Yerel Kurulum / Local Setup

```bash
git clone https://github.com/koddervisi/dervis-kasa.git
cd dervis-kasa
npm install
npm run dev
```

### Test ve Derleme / Test & Build

```bash
npm test
npm run build
npm run preview
```

## Lisans / License

[MIT](LICENSE) — Yazılımcı Derviş (`@koddervisi`)
