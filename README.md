# بيت: تصميم البيت ثنائي وثلاثي الأبعاد

## التشغيل على الكمبيوتر
تحتاج Node.js 22.
```
npm ci
npm run dev      # للتطوير
npm test         # الاختبارات
npm run build    # الناتج في مجلد dist
```

## النشر على الإنترنت (GitHub Pages)
1. أنشئ مستودعًا على GitHub. في الحساب المجاني يجب أن يكون عامًا (public) لتعمل Pages، أي أن الكود سيكون ظاهرًا للجميع.
2. ارفع محتويات المشروع إلى الفرع `main` باستخدام GitHub Desktop، حتى لا يضيع المجلد المخفي `.github`.
3. من Settings ثم Pages اختر Source = **GitHub Actions**.
4. من Actions شغّل `web`. يظهر الرابط داخل خطوة النشر.

## بناء APK موقّع
1. أنشئ مفتاح التوقيع مرة واحدة (أداة keytool تأتي مع Java). استخدم كلمة سر واحدة قوية:
```
keytool -genkeypair -v -keystore beit.jks -alias beit -keyalg RSA -keysize 2048 -validity 10000
```
2. حوّل المفتاح إلى نص.
   - ويندوز (PowerShell): `[Convert]::ToBase64String([IO.File]::ReadAllBytes("$PWD\beit.jks")) | Set-Clipboard`
   - لينكس أو ماك: `base64 < beit.jks`
3. من Settings ثم Secrets and variables ثم Actions أضف `KEYSTORE_BASE64` (النص) و `KEYSTORE_PASSWORD`.
4. من Actions شغّل `apk`، ثم نزّل `beit-apk` وفك الضغط وثبّت الملف على الهاتف.

**احتفظ بنسخة من `beit.jks` وكلمة السر في مكان آمن ولا ترفعهما إلى المستودع.** بدونهما لا يمكنك تحديث التطبيق المثبت.

## التحديث
- عدّل الكود وشغّل `npm test` ثم ارفع التغييرات. الموقع يتحدّث تلقائيًا.
- لإصدار APK جديد شغّل `apk` مرة أخرى. رقم الإصدار يزيد تلقائيًا.

## ملاحظات
- المشاريع محفوظة على الجهاز فقط. صدّر ملف المشروع كنسخة احتياطية.
- المساحات محسوبة من منتصف الجدران.
- التراخيص في `LICENSES.md`.
