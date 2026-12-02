# دعوة خطوبة ياسمين ويوسف

صفحة دعوة واحدة، كل حاجة فيها محلية (خطوط، صور، أيقونات، موسيقى) ومفيش أي CDN.

## تشغيل محلي
أي سيرفر ستاتيك، مثال:
```
python3 -m http.server 8000
```

## تعديل المحتوى
- **التاريخ والساعة**: `assets/js/config.js` → `dateISO` (التاريخ المكتوب في الصفحة والعدّاد الاتنين بيتحسبوا منه).
- **نص الدعوة والأسماء**: `index.html` (قسم `.hero`).
- **المكان**: `index.html` (قسم `.venue`)، ولينك الخريطة في نفس المكان.
- **الصور**: استبدل `assets/img/photo-1.jpg` .. `photo-4.jpg` بصورهم (نفس الأسماء، مقاس 4:5 أحسن حاجة). الصور الحالية مؤقتة (ستوك من Wikimedia Commons: Sine lolo CC BY-SA 4.0، و Wesley Tingey CC0). امسح علامة `photo__tag` وسطر `.credit` في آخر `index.html` بعد ما تحط الصور الحقيقية.
- **الموسيقى**: استبدل `assets/audio/theme.mp3`.
- **الألوان**: كلها في أول `assets/css/styles.css` تحت `:root` (champagne / gold-light / gold / gold-deep / cream / ivory / pearl / blush / blush-deep / bronze / bronze-deep).
- **نص المشاركة**: `assets/js/config.js` → `shareText`.

## السلوك
- أول شاشة فيها زرار واحد لتشغيل الصوت (المتصفحات بتمنع الصوت من غير لمسة). بعد الضغطة الفراشة بتفتح جناحيها والدعوة بتظهر وتتحرك جوّه الأجنحة. فيه زرار "افتح بدون صوت".
- شكل الفراشة بيتولّد من `tools/make_butterfly.py`.
- بعد الفتح بتتحرك لوحدها من أول الصفحة لآخرها وتقف عند كل عنصر، وأول ما المستخدم يعمل سكرول أو يلمس حاجة بتوقف فورًا ويسوق هو بنفسه.

## نشر
GitHub Pages من فرع `main` — الرابط: https://0gemy.github.io/yasmin-youssef-invite/
