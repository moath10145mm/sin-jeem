# سين جيم V24.1 — Analytics Edition

## الحالة
تكامل GA4 اختياري، ولا يجمع أي حدث قبل تفعيل معرّف القياس وموافقة الزائر. لا يحتاج إلى خادم خاص. لم يتم ربط حساب حقيقي أو إرسال بيانات إلى Google في الاختبارات المحلية. لا ترفع حزمة التحديث كملف ZIP؛ فك الضغط ثم ارفع محتوياتها إلى جذر المستودع. الصور والخطوط وملفات V24.0 الأخرى لا تتغير. احتفظ بـ Release v24.0.0.

## 1. إنشاء الحساب والربط
1. افتح https://analytics.google.com/ بحسابك الشخصي. من Admin أنشئ GA4 Property باسم Sin Jeem، واختر المنطقة الزمنية Oman (إن ظهرت) أو GMT+04:00 / Muscat والعملة OMR.
2. Data streams → Web، ثم Website URL: https://moath10145mm.github.io/sin-jeem/ ؛ Stream name: Sin Jeem Web. أوقف Enhanced measurement (لتجنب جمع أحداث وروابط إضافية تلقائيًا؛ page_view يُرسل من اللعبة مرة واحدة بعد الموافقة).
3. انسخ Measurement ID الذي يبدأ بـ `G-` من Stream details، وليس Stream ID الرقمي. في `analytics-config.js` ضع المعرف في قيمة measurementId بين علامتي الاقتباس؛ لا تضع أي مفتاح سري أو بيانات تسجيل الدخول. معرّف القياس ليس سرًا.
4. اضبط Google signals والإعلانات على الإيقاف، ولا تربط Google Ads. راجع Data retention وسياسة الخصوصية. فعّل حجب معاملات URL الحساسة في Data redaction عند الحاجة. لا تضف Google tag آخر لنفس الصفحة لتجنب التكرار.
5. ارفع `index.html` و`analytics.js` و`analytics-config.js` و`docs/ANALYTICS-SETUP.md` و`docs/ANALYTICS-TEST.md` إلى جذر المستودع (المجلد docs اختياري). لا تحذف assets. لا تنشر النسخة كتحديث مستقر قبل اختبارها.
6. بعد نجاح GitHub Actions افتح اللعبة في نافذة خاصة. في أسفل الإعدادات وافق على الإحصائيات. ابدأ مباراة، استخدم مساعدة، احسم سؤالًا، وأنهِ المباراة. تحقق من Reports → Realtime لظهور أحداث sj_؛ استخدم Tag Assistant أو DebugView عند الحاجة. اختبر أيضًا الرفض وسحب الموافقة. أوقف الموافقة بعد اختبارك إذا لا تريد إدراج زيارات الاختبار؛ ويمكن إعداد فلتر internal traffic مدروس إن لزم.

## 2. قاموس الأحداث
| الحدث | معنى الحدث | المعلمات المخصصة |
|---|---|---|
| page_view | تحميل صفحة بموافقة، مرة واحدة لكل صفحة | game_version |
| sj_match_start | مباراة جاهزة بعد بناء اللوحة فعليًا | timer_seconds |
| sj_category_selected | مرة لكل فئة في المباراة، 6 لكل مباراة | quiz_category |
| sj_aid_selected | مرة لكل مساعدة مختارة لكل فريق، 6 لكل مباراة | power_up |
| sj_aid_used | مرة لكل مساعدة استُهلكت فعليًا، لا عند تفعيلها وإلغائها | power_up |
| sj_question_result | حسم خانة واحدة، لا يُحسب السؤال المستبدل قبل حسمه | quiz_category, difficulty_points, question_outcome, correct_count |
| sj_match_end | انتهاء المباراة أو استبدالها بمباراة جديدة | match_status, match_seconds, settled_questions |

`game_version` يُرسل مع جميع أحداث اللعبة. `match_status`: completed = حسم جميع الخانات، ended_early = إنهاء يدوي قبل اكتمالها، replaced = استبدالها بمباراة أخرى. إغلاق الصفحة المفاجئ لا يرسل حدث انتهاء مضمونًا. مدة المباراة هي الزمن المنقضي منذ تجهيزها وتشمل المقدمة والاستراحات، وليست زمن الإجابة فقط.

## 3. تسجيل الأبعاد والمقاييس في GA4
من Admin → Data display → Custom definitions أنشئ الأبعاد التالية بنطاق Event. اكتب Event parameter كما هو أدناه (حروف إنجليزية صغيرة):

| Dimension name | Event parameter |
|---|---|
| Game version | game_version |
| Quiz category | quiz_category |
| Power-up | power_up |
| Difficulty points | difficulty_points |
| Question outcome | question_outcome |
| Match status | match_status |

Custom metrics (Event scope):

| Metric name | Event parameter | Unit |
|---|---|---|
| Match duration | match_seconds | Seconds |
| Correct questions | correct_count | Standard |
| Settled questions | settled_questions | Standard |

يمكن إضافة timer_seconds كمقياس اختياري، لكن لا يستخدم في لوحة الأساس. قد تستغرق الأبعاد والمقاييس 24–48 ساعة لتظهر في التقارير؛ ليست معبأة بأثر رجعي للبيانات التي تسبق إعدادها.

## 4. لوحة خاصة — GA4 Explore
من Explore → Blank أنشئ Free form exploration باسم Sin Jeem Developer Dashboard. لا تشارك صلاحيات الحساب مع العامة. أنشئ تبويبات حسب الجدول. استخدم نطاقًا زمنيًا موحدًا. التقارير الجاهزة تعرض الزيارات والأجهزة والدول والعودة، والتقارير التالية تعرض تفاصيل اللعب.

| التبويب | Rows | Values | Filter |
|---|---|---|---|
| Matches | Event name, Match status | Event count | Event name matches regex `^sj_match_(start\|end)$` (اكتب في الحقل `^sj_match_(start|end)$`) |
| Categories | Quiz category | Event count | Event name exactly `sj_category_selected` |
| Selected aids | Power-up | Event count | Event name exactly `sj_aid_selected` |
| Used aids | Power-up | Event count | Event name exactly `sj_aid_used` |
| Difficulty | Difficulty points, Question outcome | Event count, Correct questions | Event name exactly `sj_question_result` |
| Duration | Match status | Match duration, Event count | Event name exactly `sj_match_end` |

لإحصائيات الزيارات استخدم Reports: Views، Total users، New users، Returning users، Country، Device category (توافر التقارير يعتمد على إعدادات Property). يمكن إنشاء تبويب Explore إضافي حسب Country وDevice category.

مؤشرات مشتقة: نسبة اكتمال تقريبية = عدد أحداث sj_match_end بحالة completed ÷ عدد sj_match_start للفترة × 100؛ قد تتأثر بالمباريات العابرة للفترة أو إغلاق الصفحة أو منع التتبع. متوسط مدة المباريات المكتملة = مجموع Match duration مع فلتر completed ÷ عدد أحداث sj_match_end مع الفلتر نفسه. نسبة الإجابات الصحيحة لكل مستوى = مجموع Correct questions ÷ Event count لحدث sj_question_result في المستوى × 100. يمكن حساب هذه النسب من تصدير CSV إلى Sheets أو إنشاء Calculated fields في Looker Studio باستخدام مصدر GA4 بعد ربط الحساب. لا تخلط المقامات بين أحداث مختلفة. لوحة Looker Studio منفصلة ليست جزءًا من هذه الحزمة ولم تُنشأ بعد.

ترجمة المساعدات: double دبل النقاط؛ extra دور إضافي؛ protect حماية السؤال؛ challenge تحدي الخصم؛ freeze تجميد الخصم؛ change تغيير السؤال؛ hint التلميح؛ time وقت إضافي.

## 5. الخصوصية والحدود
- لا يرسل الكود أسماء الفرق أو نص السؤال أو الإجابة أو نتائج فريق بعينه. ترسل الأحداث فئة السؤال ومستواه ومؤشر الإجابة الصحيح/غير المجاب فقط. لا يرسل كود اللعبة معرّف مستخدم مخصصًا، لكن خدمة GA4 تستخدم بيانات تقنية ومعرّفات/كوكيز وفق موافقة المستخدم. البلد والجهاز تقدير من Google، وليس موقع GPS.
- قبل الموافقة، لا يُحمّل Google tag من هذا التكامل. تحفظ الموافقة/الرفض وحدها في LocalStorage، لا المباراة. يمكن سحب الموافقة من نفس القسم؛ ولا يزيل ذلك ما سبق إرساله. اللعبة تعمل عند الرفض أو عدم الاتصال.
- الأرقام تخص الأجهزة/المتصفحات الموافقة، لا جميع الزوار بالضرورة. الزائر الفريد ليس بالضرورة شخصًا فريدًا، والجمع بين أجهزة مختلفة ليس مضمونًا. لا يعتمد عدّ المباريات على خادم موثوق ضد التلاعب؛ هي مؤشرات استخدام تقريبية.
- راجع متطلبات الخصوصية والكوكيز بحسب نطاق جمهور الموقع. الإحصاءات اختيارية ولا تستخدم للإعلانات في هذا التكامل. لا تنشر ملفات بيانات أو صلاحيات لوحة التقارير للعامة.

## المراجع
- https://support.google.com/analytics/answer/14183469
- https://support.google.com/analytics/answer/14240153
- https://support.google.com/analytics/answer/14239619
- https://developers.google.com/tag-platform/security/guides/consent
