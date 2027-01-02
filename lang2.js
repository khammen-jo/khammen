// ترجمة واجهة الألعاب: العربي هو المفتاح، والقيم en, fr, es, tr
let LANG2 = "ar"; try { LANG2 = JSON.parse(localStorage.getItem("kh-lang")) || (navigator.language || "ar").slice(0, 2); } catch (e) {}
if (!["ar", "en", "fr", "es", "tr"].includes(LANG2)) LANG2 = "en";
const X2 = {
"⭐ نجوم السهرة": ["⭐ Stars of the night", "⭐ Stars de la soirée", "⭐ Estrellas de la noche", "⭐ Gecenin yıldızları"],
"🎙️ انضم": ["🎙️ Join", "🎙️ Rejoindre", "🎙️ Unirse", "🎙️ Katıl"],
"🎙️ اطلب الإذن مرة أخرى": ["🎙️ Ask for permission again", "🎙️ Redemander l'autorisation", "🎙️ Pedir permiso otra vez", "🎙️ Tekrar izin iste"],
"اختر «سماح» في رسالة الهاتف ليعمل المايك": ["Tap Allow in your phone's message to turn the mic on", "Touche « Autoriser » dans le message du téléphone", "Toca «Permitir» en el mensaje del teléfono", "Mikrofon için telefonun mesajında İzin Ver'e dokun"],
"المايك مرفوض على هذا الهاتف": ["The mic is blocked on this phone", "Le micro est bloqué sur ce téléphone", "El micrófono está bloqueado en este teléfono", "Bu telefonda mikrofon engelli"],
"لم يفتح المايك، جرّب مرة أخرى": ["The mic didn't open, try again", "Le micro ne s'est pas ouvert, réessaie", "El micro no se abrió, prueba otra vez", "Mikrofon açılmadı, tekrar dene"],
"افتح الرابط من سفاري أو كروم، لأن هذا التطبيق يمنع المايك": ["Open the link in Safari or Chrome, this app blocks the mic", "Ouvre le lien dans Safari ou Chrome, cette appli bloque le micro", "Abre el enlace en Safari o Chrome, esta app bloquea el micro", "Bağlantıyı Safari veya Chrome'da aç, bu uygulama mikrofonu engelliyor"],
"الإعدادات، ثم التطبيقات، ثم Safari، ثم المايكروفون، واختر «سماح». بعدها حدّث الصفحة": ["Settings > Apps > Safari > Microphone > Allow, then reload", "Réglages > Apps > Safari > Micro > Autoriser, puis recharge", "Ajustes > Apps > Safari > Micrófono > Permitir, y recarga", "Ayarlar > Uygulamalar > Safari > Mikrofon > İzin Ver, sonra yenile"],
"اضغط على القفل بجانب الرابط، ثم الأذونات، ثم المايكروفون، واختر «سماح»": ["Tap the lock next to the address > Permissions > Microphone > Allow", "Touche le cadenas près de l'adresse > Autorisations > Micro > Autoriser", "Toca el candado junto a la dirección > Permisos > Micrófono > Permitir", "Adresin yanındaki kilide dokun > İzinler > Mikrofon > İzin Ver"],
"👥 المختبئين": ["👥 Hiders", "👥 Cachés", "👥 Escondidos", "👥 Saklananlar"],
"لا يوجد مختبئ غيرك الآن": ["No other hiders left", "Plus personne d'autre de caché", "No quedan otros escondidos", "Saklanan başka kimse yok"],
"فحص الصوت": ["Sound check", "Test du son", "Prueba de sonido", "Ses kontrolü"],
"المايك مفتوح": ["Mic is on", "Micro activé", "Micrófono activado", "Mikrofon açık"],
"المايك عندك مغلق": ["Your mic is off", "Ton micro est coupé", "Tu micrófono está apagado", "Mikrofonun kapalı"],
"الهاتف أوقف المايك مؤقتاً. أغلق المكالمات أو التطبيقات الأخرى": ["The phone paused your mic. End calls or close other apps", "Le téléphone a coupé le micro. Ferme les appels ou autres applis", "El teléfono pausó el micro. Cierra llamadas u otras apps", "Telefon mikrofonu durdurdu. Aramaları ve diğer uygulamaları kapat"],
"✓ المايك يلتقط صوتك": ["✓ Your mic picks you up", "✓ Ton micro te capte", "✓ Tu micro te capta", "✓ Mikrofon sesini alıyor"],
"تكلّم الآن لنتأكد من المايك...": ["Say something to test the mic...", "Dis quelque chose pour tester...", "Di algo para probar...", "Test için bir şey söyle..."],
"✗ لا نسمع صوتك. ارفع يدك عن المايك أو أغلق التطبيقات التي تستخدمه": ["✗ We can't hear you. Uncover the mic or close apps using it", "✗ On ne t'entend pas. Découvre le micro ou ferme les applis", "✗ No te oímos. Destapa el micro o cierra otras apps", "✗ Seni duymuyoruz. Mikrofonu aç ya da kullanan uygulamaları kapat"],
"المس الشاشة لتشغيل الصوت": ["Tap the screen to turn sound on", "Touche l'écran pour activer le son", "Toca la pantalla para activar el sonido", "Sesi açmak için ekrana dokun"],
"لا يوجد أحد غيرك في الغرفة بعد": ["Nobody else is in the room yet", "Personne d'autre pour l'instant", "Aún no hay nadie más", "Odada henüz başka kimse yok"],
"مايكه مغلق": ["Their mic is off", "Son micro est coupé", "Su micro está apagado", "Mikrofonu kapalı"],
"✓ صوته يصل إليك": ["✓ You can hear them", "✓ Tu l'entends", "✓ Le oyes", "✓ Onu duyuyorsun"],
"نوصل صوته إليك...": ["Connecting their voice...", "Connexion de sa voix...", "Conectando su voz...", "Sesi bağlanıyor..."],
"✗ صوته لا يصل. اطلب منه أن يحدّث الصفحة": ["✗ Their voice isn't arriving. Ask them to reload", "✗ Sa voix n'arrive pas. Demande-lui de recharger", "✗ Su voz no llega. Pídele que recargue", "✗ Sesi gelmiyor. Sayfayı yenilemesini iste"],
"عبر الطريق الاحتياطي": ["Through the backup route", "Par la voie de secours", "Por la vía de respaldo", "Yedek yoldan"],
"✓ يسمعك": ["✓ They hear you", "✓ Il t'entend", "✓ Te oye", "✓ Seni duyuyor"],
"ننتظر تأكيد أنه يسمعك...": ["Checking that they hear you...", "On vérifie qu'il t'entend...", "Comprobando que te oye...", "Seni duyduğu kontrol ediliyor..."],
"✗ لا يسمعك. اطلب منه أن يحدّث الصفحة": ["✗ They can't hear you. Ask them to reload", "✗ Il ne t'entend pas. Demande-lui de recharger", "✗ No te oye. Pídele que recargue", "✗ Seni duymuyor. Sayfayı yenilemesini iste"],
"تطبيق آخر يستخدم المايك. أغلقه ثم جرّب": ["Another app is using the mic. Close it and retry", "Une autre appli utilise le micro. Ferme-la et réessaie", "Otra app usa el micro. Ciérrala y prueba", "Mikrofonu başka uygulama kullanıyor. Kapatıp dene"],
"جسمك يضوي! جزء منه داخل شيء أو مخفي وراءه": ["You're glowing! Part of you is inside or behind something", "Tu brilles ! Une partie de toi est dans ou derrière un objet", "¡Brillas! Una parte de ti está dentro o detrás de algo", "Parlıyorsun! Bir parçan bir şeyin içinde veya arkasında"],
"تمام، انطفأ الضوء ✓": ["Good, the glow is off ✓", "Bien, plus de lueur ✓", "Bien, ya no brillas ✓", "Tamam, ışık söndü ✓"],
"اقفز": ["Jump", "Sauter", "Saltar", "Zıpla"],
"ممنوع الغش: من يدخل في الأثاث أو يختبئ وراءه يضوي جسمه.": ["No cheating: hide inside or behind things and your body glows.", "Pas de triche : caché dans ou derrière un objet, ton corps brille.", "Sin trampas: si te metes dentro o detrás de algo, brillas.", "Hile yok: eşyanın içine veya arkasına saklanan parlar."],
"👁️ تابع الباحث": ["👁️ Follow seeker", "👁️ Suivre le chercheur", "👁️ Seguir al buscador", "👁️ Ebeyi izle"],
"من عيونه": ["Through their eyes", "Par ses yeux", "Desde sus ojos", "Onun gözünden"],
"🙋 شوف حالك": ["🙋 See yourself", "🙋 Te voir", "🙋 Verte", "🙋 Kendini gör"],
"الباحث لم يتحرك بعد": ["The seeker hasn't moved yet", "Le chercheur n'a pas encore bougé", "El buscador aún no se mueve", "Ebe henüz hareket etmedi"],
"صفّارة قريبة جداً! 🔥": ["Whistle, very close! 🔥", "Sifflement tout près ! 🔥", "¡Silbido muy cerca! 🔥", "Islık çok yakın! 🔥"],
"صفّارة قريبة منك 👂": ["Whistle nearby 👂", "Sifflement proche 👂", "Silbido cerca 👂", "Yakında ıslık 👂"],
"صفّارة بعيدة 👂": ["Whistle far away 👂", "Sifflement lointain 👂", "Silbido lejano 👂", "Uzakta ıslık 👂"],
"صفّرت! انتبه 🤫": ["You whistled! Careful 🤫", "Tu as sifflé ! Attention 🤫", "¡Silbaste! Cuidado 🤫", "Islık çaldın! Dikkat 🤫"],
"فرشاة": ["Brush", "Pinceau", "Pincel", "Fırça"],
"سحب لون": ["Pick", "Pipette", "Cuentagotas", "Renk al"],
"ممحاة": ["Eraser", "Gomme", "Borrador", "Silgi"],
"تدوير": ["Turn", "Tourner", "Girar", "Döndür"],
"كل الألوان": ["All colours", "Toutes les couleurs", "Todos los colores", "Tüm renkler"],
"ارسم على جسمك بإصبعك": ["Draw on your body with a finger", "Dessine sur ton corps", "Dibuja en tu cuerpo", "Parmağınla vücuduna çiz"],
"المس أي مكان لتأخذ لونه": ["Touch anything to take its colour", "Touche un endroit pour prendre sa couleur", "Toca algo para tomar su color", "Rengini almak için dokun"],
"امسح ما لوّنته": ["Wipe off your paint", "Efface ta peinture", "Borra lo pintado", "Boyayı sil"],
"اسحب لتدور حول جسمك": ["Drag to turn around your body", "Glisse pour tourner autour", "Arrastra para girar", "Dönmek için sürükle"],
"أخذت اللون ✓ لوّن الآن": ["Colour taken ✓ Now paint", "Couleur prise ✓ Peins", "Color tomado ✓ Pinta", "Renk alındı ✓ Şimdi boya"],
"امشِ في الغرف واختر مكانك ووضعيتك.": ["Walk around the rooms, pick a spot and a pose.", "Marche dans les pièces, choisis une place et une pose.", "Camina por las salas, elige sitio y pose.", "Odalarda yürü, yerini ve pozunu seç."],
"خذ ألوان المكان ولوّن جسمك حتى تختفي.": ["Take the colours around you and paint your body until you vanish.", "Prends les couleurs du lieu et peins ton corps pour disparaître.", "Toma los colores del lugar y pinta tu cuerpo hasta desaparecer.", "Çevrendeki renkleri al, kaybolana kadar vücudunu boya."],
"الباحث يمشي ويبحث، ومن لا يكشفه أحد يربح.": ["The seeker walks and searches. Stay unseen to win.", "Le chercheur fouille. Si personne ne te trouve, tu gagnes.", "El buscador recorre las salas. Si nadie te ve, ganas.", "Ebe dolaşıp arar. Bulunmayan kazanır."],
"المكان": ["Map", "Lieu", "Mapa", "Harita"],
"عشوائي": ["Random", "Au hasard", "Al azar", "Rastgele"],
"طور اللعب": ["Mode", "Mode", "Modo", "Mod"],
"كلاسيك": ["Classic", "Classique", "Clásico", "Klasik"],
"عدوى": ["Infection", "Infection", "Infección", "Bulaşma"],
"وقت الاختباء": ["Hiding time", "Temps pour se cacher", "Tiempo para esconderse", "Saklanma süresi"],
"أكمل العدد بالكمبيوتر": ["Fill with bots up to", "Compléter avec des bots", "Completar con bots", "Botlarla tamamla"],
"بدون": ["Off", "Sans", "Sin", "Yok"],
"عدوى: من ينكشف يساعد الباحث": ["Infection: anyone found helps the seeker", "Infection : qui est trouvé aide le chercheur", "Infección: quien sea encontrado ayuda al buscador", "Bulaşma: bulunan ebeye yardım eder"],
"المنزل": ["House", "Maison", "Casa", "Ev"],
"المطبخ": ["Kitchen", "Cuisine", "Cocina", "Mutfak"],
"غرف النوم": ["Bedrooms", "Chambres", "Dormitorios", "Yatak odaları"],
"المدرسة": ["School", "École", "Escuela", "Okul"],
"السوبرماركت": ["Supermarket", "Supermarché", "Supermercado", "Market"],
"الحديقة": ["Garden", "Jardin", "Jardín", "Bahçe"],
"بيت الجد": ["Grandpa's house", "Maison du grand-père", "Casa del abuelo", "Dede evi"],
"اختبئ": ["Hide", "Me cacher", "Esconderme", "Saklan"],
"ابحث": ["Seek", "Chercher", "Buscar", "Ara"],
"وحدك مع الكمبيوتر": ["Solo, against bots", "Seul contre des bots", "Solo, contra bots", "Tek başına, botlara karşı"],
"🌐 العب مع ناس عشوائيين": ["🌐 Play with random people", "🌐 Jouer avec des inconnus", "🌐 Jugar con gente al azar", "🌐 Rastgele kişilerle oyna"],
"النسخة الخفيفة للأجهزة القديمة": ["Light version for old devices", "Version légère pour vieux appareils", "Versión ligera para móviles antiguos", "Eski cihazlar için hafif sürüm"],
"جهازك لا يدعم 3D": ["Your device doesn't support 3D", "Ton appareil ne gère pas la 3D", "Tu dispositivo no admite 3D", "Cihazın 3D desteklemiyor"],
"جهّزنا لك نسخة خفيفة من نفس الفكرة تعمل على الأجهزة القديمة.": ["Here's a light version of the same idea that runs on old devices.", "Voici une version légère de la même idée pour vieux appareils.", "Aquí tienes una versión ligera para dispositivos antiguos.", "Aynı fikrin eski cihazlarda çalışan hafif sürümü hazır."],
"العب النسخة الخفيفة": ["Play the light version", "Jouer à la version légère", "Jugar la versión ligera", "Hafif sürümü oyna"],
"نجهّز المكان...": ["Getting the place ready...", "On prépare le lieu...", "Preparando el lugar...", "Yer hazırlanıyor..."],
"الزق بالجدار": ["Stick to wall", "Coller au mur", "Pegarse a la pared", "Duvara yapış"],
"▲ ارفع": ["▲ Up", "▲ Monter", "▲ Subir", "▲ Yukarı"],
"▼ نزّل": ["▼ Down", "▼ Descendre", "▼ Bajar", "▼ Aşağı"],
"بصمة": ["Print", "Empreinte", "Huella", "Baskı"],
"نايم": ["Lying", "Allongé", "Tumbado", "Yatan"],
"امسك": ["Catch", "Attraper", "Atrapar", "Yakala"],
"صفّر لهم 😗 +20": ["Whistle 😗 +20", "Siffler 😗 +20", "Silbar 😗 +20", "Islık çal 😗 +20"],
"سمعت صفّارة! 👂": ["You heard a whistle! 👂", "Un sifflement ! 👂", "¡Un silbido! 👂", "Islık duydun! 👂"],
"اقترب من جدار أولاً": ["Get closer to a wall first", "Approche-toi d'un mur", "Acércate a una pared", "Önce bir duvara yaklaş"],
"جسمك داخل الجدار، حرّكه قليلاً": ["You're inside the wall, move a little", "Tu es dans le mur, bouge un peu", "Estás dentro de la pared, muévete", "Duvarın içindesin, biraz oyna"],
"امشِ واختر مكانك ووضعيتك": ["Walk, then pick your spot and pose", "Marche et choisis ta place et ta pose", "Camina y elige sitio y pose", "Yürü, yerini ve pozunu seç"],
"المس المكان لتأخذ لونه، ولوّن جسمك. اسحب لتدور حوله": ["Tap anything to take its colour, then paint your body. Drag to turn", "Touche un objet pour sa couleur, peins ton corps. Glisse pour tourner", "Toca algo para tomar su color y píntate. Arrastra para girar", "Renk almak için dokun, vücudunu boya. Dönmek için sürükle"],
"ساعد الباحث وابحث معه!": ["Help the seeker find the rest!", "Aide le chercheur !", "¡Ayuda al buscador!", "Ebeye yardım et!"],
"ستدخل في الجولة القادمة، تجوّل الآن": ["You join next round. Look around for now", "Tu entres à la prochaine manche", "Entras en la próxima ronda", "Sonraki turda giriyorsun, şimdilik gez"],
"الغرفة ممتلئة، الحد 12 لاعباً": ["Room is full (12 players max)", "Salle pleine (12 max)", "Sala llena (máx. 12)", "Oda dolu (en fazla 12)"],
"تحتاج إلى لاعبَين على الأقل، أو شغّل لاعبي الكمبيوتر": ["You need two players, or turn bots on", "Il faut deux joueurs, ou active les bots", "Hacen falta dos jugadores, o activa los bots", "En az iki oyuncu gerekir ya da botları aç"],
"تمويه": ["Camo", "Camouflage", "Camuflaje", "Kamuflaj"],
"لوّن حالك مثل الجدار واختفِ": ["Paint yourself like the wall and vanish", "Peins-toi comme le mur et disparais", "Píntate como la pared y desaparece", "Kendini duvar gibi boya ve kaybol"],
"اختر مكانك على الجدار ووضعية جسمك.": ["Pick your spot on the wall and a pose.", "Choisis ta place sur le mur et ta pose.", "Elige tu sitio en la pared y una pose.", "Duvarda yerini ve pozunu seç."],
"خذ ألوان الجدار ولوّن جسمك حتى تختفي.": ["Take the wall's colours and paint your body until you vanish.", "Prends les couleurs du mur et peins ton corps pour disparaître.", "Toma los colores de la pared y pinta tu cuerpo hasta desaparecer.", "Duvarın renklerini al, kaybolana kadar vücudunu boya."],
"ابحث عن أصحابك والمسهم قبل أن ينتهي الوقت.": ["Find your friends and tap them before time runs out.", "Trouve tes amis et touche-les avant la fin du temps.", "Encuentra a tus amigos y tócalos antes de que acabe el tiempo.", "Süre bitmeden arkadaşlarını bul ve dokun."],
"وقت التلوين": ["Painting time", "Temps de peinture", "Tiempo para pintar", "Boyama süresi"],
"الكل يختبئ ويبحث": ["Everyone hides and seeks", "Tout le monde se cache et cherche", "Todos se esconden y buscan", "Herkes saklanır ve arar"],
"باحث واحد بالدور": ["One seeker, taking turns", "Un chercheur à tour de rôle", "Un buscador por turnos", "Sırayla tek ebe"],
"واقف": ["Standing", "Debout", "De pie", "Ayakta"],
"نجمة": ["Star", "Étoile", "Estrella", "Yıldız"],
"كرة": ["Ball", "Boule", "Bola", "Top"],
"جالس": ["Sitting", "Assis", "Sentado", "Oturan"],
"راقص": ["Dancing", "Danseur", "Bailando", "Dans eden"],
"↻ لفّ": ["↻ Turn", "↻ Tourner", "↻ Girar", "↻ Döndür"],
"لوّن جسمك": ["Paint your body", "Peindre mon corps", "Pintar mi cuerpo", "Vücudunu boya"],
"املأ": ["Fill", "Remplir", "Llenar", "Doldur"],
"أفتح": ["Lighter", "Clair", "Claro", "Açık"],
"أغمق": ["Darker", "Foncé", "Oscuro", "Koyu"],
"تراجع": ["Undo", "Annuler", "Deshacer", "Geri al"],
"غيّر مكانك": ["Move", "Changer de place", "Cambiar de sitio", "Yer değiştir"],
"أكمل التلوين": ["Keep painting", "Continuer à peindre", "Seguir pintando", "Boyamaya devam"],
"لون": ["Colour", "Couleur", "Color", "Renk"],
"حجم الفرشاة": ["Brush size", "Taille du pinceau", "Tamaño del pincel", "Fırça boyutu"],
"تكبير": ["Zoom in", "Zoomer", "Acercar", "Yakınlaştır"],
"تصغير": ["Zoom out", "Dézoomer", "Alejar", "Uzaklaştır"],
"اسحب جسمك إلى المكان الذي تريده": ["Drag your body to any spot", "Glisse ton corps où tu veux", "Arrastra tu cuerpo a donde quieras", "Vücudunu istediğin yere sürükle"],
"المس الجدار لتأخذ لونه، والمس جسمك لتلوّن": ["Touch the wall to take its colour, touch your body to paint", "Touche le mur pour prendre sa couleur, ton corps pour peindre", "Toca la pared para tomar su color, tu cuerpo para pintar", "Renk almak için duvara, boyamak için vücuduna dokun"],
"أنت جاهز، ننتظر الباقين": ["You're ready. Waiting for the others", "Tu es prêt, on attend les autres", "Estás listo, esperamos a los demás", "Hazırsın, diğerleri bekleniyor"],
"لحظة... ركّز أولاً": ["Wait... look closely", "Attends... regarde bien", "Espera... fíjate bien", "Bekle... iyi bak"],
"هذا أنت 😅": ["That's you 😅", "C'est toi 😅", "Ese eres tú 😅", "Bu sensin 😅"],
"كشفك": ["You were found by", "Trouvé par", "Te encontró", "Seni bulan:"],
"كشف": ["found", "a trouvé", "encontró a", "buldu:"],
"انكشفت!": ["You were found!", "Trouvé !", "¡Te encontraron!", "Bulundun!"],
"كشفته!": ["Found one!", "Trouvé !", "¡Encontrado!", "Buldun!"],
"غلط! خسرت 3 ثوانٍ": ["Wrong! -3 seconds", "Raté ! -3 secondes", "¡Fallo! -3 segundos", "Yanlış! -3 saniye"],
"قريبون منك! لا تتنفس 🤫": ["They're close! Don't breathe 🤫", "Ils sont tout près ! Ne respire plus 🤫", "¡Están cerca! No respires 🤫", "Çok yakınlar! Nefes alma 🤫"],
"كشفتهم كلهم!": ["You found them all!", "Tous trouvés !", "¡Los encontraste a todos!", "Hepsini buldun!"],
"انتهى الوقت": ["Time's up", "Temps écoulé", "Se acabó el tiempo", "Süre doldu"],
"المستوى التالي": ["Next level", "Niveau suivant", "Siguiente nivel", "Sonraki seviye"],
"أنت الباحث! احفظ المكان قبل أن يختبئوا": ["You're the seeker! Memorise the place before they hide", "Tu cherches ! Mémorise le lieu avant qu'ils se cachent", "¡Tú buscas! Memoriza el lugar antes de que se escondan", "Ebe sensin! Saklanmadan önce yeri ezberle"],
"الباحث": ["Seeker", "Chercheur", "Buscador", "Ebe"],
"يلا نبدأ البحث...": ["Here comes the hunt...", "La recherche commence...", "Empieza la búsqueda...", "Arama başlıyor..."],
"ابحث عنهم والمسهم!": ["Find them and tap them!", "Trouve-les et touche-les !", "¡Búscalos y tócalos!", "Onları bul ve dokun!"],
"لا تتنفس، الباحث وصل!": ["Don't breathe, the seeker is here!", "Ne respire plus, le chercheur arrive !", "¡No respires, llegó el buscador!", "Nefes alma, ebe geldi!"],
"هؤلاء لم يكشفهم أحد 👑": ["Nobody found these 👑", "Personne ne les a trouvés 👑", "Nadie los encontró 👑", "Bunları kimse bulamadı 👑"],
"انكشف الجميع!": ["Everyone was found!", "Tout le monde a été trouvé !", "¡Encontraron a todos!", "Herkes bulundu!"],
"ولد": ["Boy", "Garçon", "Niño", "Erkek"],
"بنت": ["Girl", "Fille", "Niña", "Kız"],
"بلد": ["Country", "Pays", "País", "Ülke"],
"أجوبة صحيحة": ["Correct answers", "Bonnes réponses", "Respuestas correctas", "Doğru cevaplar"],
"مدينة": ["city", "ville", "ciudad", "şehir"],
"اسم ولد": ["boy's name", "prénom de garçon", "nombre de niño", "erkek adı"],
"اسم بنت": ["girl's name", "prénom de fille", "nombre de niña", "kız adı"],
"ناقصة": ["incomplete", "incomplet", "incompleta", "eksik"],
"حرف غلط": ["wrong letter", "mauvaise lettre", "letra incorrecta", "yanlış harf"],
"مش بالقاموس": ["not in dictionary", "hors dictionnaire", "no está en el diccionario", "sözlükte yok"],
"مش بلد": ["not a country", "pas un pays", "no es un país", "ülke değil"],
"انحكت قبل": ["already used", "déjà dit", "ya usada", "daha önce söylendi"],
"ملغاة": ["cancelled", "annulé", "anulada", "iptal"],
"اضغط على أي كلمة لتلغيها أو تقبلها": ["Tap any word to reject or accept it", "Touche un mot pour le refuser ou l'accepter", "Toca una palabra para anularla o aceptarla", "Bir kelimeyi iptal veya kabul için dokun"],
"عدد الأسئلة": ["Questions", "Questions", "Preguntas", "Soru sayısı"],
"وقت السؤال": ["Time per question", "Temps par question", "Tiempo por pregunta", "Soru süresi"],
"وقت الجولة": ["Round time", "Temps par manche", "Tiempo por ronda", "Tur süresi"],
"وقت كل لعبة": ["Time per game", "Temps par jeu", "Tiempo por juego", "Oyun süresi"],
"تلقائي": ["Auto", "Auto", "Auto", "Otomatik"],
"حرف واحد، والتصحيح علينا": ["One letter, we do the marking", "Une lettre, on corrige", "Una letra, corregimos nosotros", "Tek harf, puanlama bizden"],
"يظهر حرف، فاكتب ولداً وبنتاً وحيواناً وجماداً ونباتاً وبلداً تبدأ به.": ["A letter appears. Write a name, animal, thing, plant and country starting with it.", "Une lettre apparaît : écris un prénom, un animal, un objet, une plante et un pays.", "Sale una letra: escribe un nombre, animal, cosa, planta y país.", "Bir harf çıkar: isim, hayvan, eşya, bitki ve ülke yaz."],
"اللعبة تصحح وحدها: المدينة ليست بلداً، والكلمة التي قلتها قبل لا تُحسب.": ["The host can tap a wrong word to cancel it.", "L'hôte peut toucher un mot faux pour l'annuler.", "El anfitrión puede tocar una palabra errónea para anularla.", "Oda sahibi yanlış kelimeye dokunup iptal edebilir."],
"كلمة لم يكتبها غيرك 10 نقاط، والمكررة 5، والغلط صفر.": ["A unique word scores 10, a shared one 5, a wrong one 0.", "Mot unique : 10, partagé : 5, faux : 0.", "Palabra única 10, repetida 5, errónea 0.", "Tek kelime 10, ortak 5, yanlış 0 puan."],
"اضغط على أي لعبة لتشيلها أو ترجعها": ["Tap a game to remove it or bring it back", "Touche un jeu pour l'enlever ou le remettre", "Toca un juego para quitarlo o volver a ponerlo", "Çıkarmak veya geri almak için oyuna dokun"],
"خلّي لعبة وحدة على الأقل": ["Keep at least one game", "Garde au moins un jeu", "Deja al menos un juego", "En az bir oyun bırak"],
"أسرع": ["Faster", "Plus vite", "Más rápido", "Hızlan"],
"ارمِ": ["Throw", "Lance", "Lanza", "At"],
"نقطة!": ["Point!", "Point !", "¡Punto!", "Sayı!"],
"اقعد!": ["Sit!", "Assis !", "¡Siéntate!", "Otur!"],
"الموسيقى شغالة": ["Music is playing", "La musique joue", "Suena la música", "Müzik çalıyor"],
"أحمر": ["Red", "Rouge", "Rojo", "Kırmızı"],
"أزرق": ["Blue", "Bleu", "Azul", "Mavi"],
"أصفر": ["Yellow", "Jaune", "Amarillo", "Sarı"],
"أخضر": ["Green", "Vert", "Verde", "Yeşil"],
"كراسي موسيقية": ["Musical Chairs", "Chaises musicales", "Sillas musicales", "Sandalye Kapmaca"],
"لما توقف الموسيقى، اركض على كرسي! دايماً في كرسي ناقص.": ["When the music stops, run to a chair! There is always one short.", "Quand la musique s'arrête, cours vers une chaise ! Il en manque toujours une.", "Cuando pare la música, corre a una silla. Siempre falta una.", "Müzik durunca sandalyeye koş! Hep bir eksik."],
"خطف الراية": ["Flag Grab", "Vol de drapeau", "Roba la bandera", "Bayrak Kapmaca"],
"فريقان! خذ الراية من النص ووصّلها لقاعدتك. ادفش حاملها لتوقع منه.": ["Two teams! Grab the flag and bring it to your base. Push the carrier to drop it.", "Deux équipes ! Prends le drapeau et ramène-le. Pousse le porteur pour qu'il le lâche.", "¡Dos equipos! Lleva la bandera a tu base. Empuja al que la lleva.", "İki takım! Bayrağı üssüne götür. Taşıyanı it, düşürsün."],
"العدوى": ["Infection", "Contagion", "Infección", "Salgın"],
"واحد معدي بيلحق الكل، واللي بينمسك بيصير معدي زيه. اصمد أطول وقت!": ["One infected player chases everyone. Get caught and you join. Survive the longest!", "Un infecté poursuit tout le monde. Attrapé, tu le rejoins. Survis le plus longtemps !", "Un infectado persigue a todos. Si te atrapa, te unes. ¡Sobrevive!", "Bir hastalıklı herkesi kovalar. Yakalanan ona katılır. En uzun dayan!"],
"سباق الهجن": ["Camel Race", "Course de chameaux", "Carrera de camellos", "Deve Yarışı"],
"اضغط «أسرع» ليطير جملك، بس لا تكثر، الجمل بيتعب! ونُط عن الحواجز.": ["Tap Faster to sprint, but not too often: camels get tired! Jump the barriers.", "Touche Plus vite pour sprinter, mais pas trop : le chameau fatigue ! Saute les barrières.", "Toca Más rápido para esprintar, sin abusar: ¡el camello se cansa! Salta las vallas.", "Hızlan'a bas ama abartma: deve yorulur! Engellerden atla."],
"اللون الصح": ["Right Colour", "La bonne couleur", "El color correcto", "Doğru Renk"],
"بنقلك لون، اركض عليه بسرعة! باقي الأرض بتوقع.": ["We call a colour, run to it! The rest of the floor falls.", "On annonce une couleur, cours-y ! Le reste du sol tombe.", "Decimos un color, ¡corre a él! El resto del suelo cae.", "Bir renk söyleriz, oraya koş! Zeminin kalanı düşer."],
"الأرض نار": ["Floor Is Lava", "Le sol brûle", "El suelo es lava", "Yer Lav"],
"البلاط اللي بيولّع رح يصير نار! اهرب منه أو نُط فوقه.": ["Glowing tiles turn to fire! Get off them or jump over.", "Les dalles qui brillent prennent feu ! Fuis ou saute.", "Las baldosas que brillan arderán. ¡Huye o salta!", "Parlayan karolar alev alır! Kaç ya da üstünden atla."],
"حرب البالونات": ["Balloon War", "Guerre des ballons", "Guerra de globos", "Balon Savaşı"],
"معك 3 بالونات. كل دفشة بتفقع وحدة! آخر واحد معه بالون بيفوز.": ["You have 3 balloons. Each push pops one! Last with a balloon wins.", "Tu as 3 ballons. Chaque poussée en crève un ! Le dernier gagne.", "Tienes 3 globos. Cada empujón revienta uno. ¡Gana el último!", "3 balonun var. Her itiş birini patlatır! Son kalan kazanır."],
"حرب البندورة": ["Tomato War", "Guerre des tomates", "Guerra de tomates", "Domates Savaşı"],
"اضغط «ارمِ» وصيب غيرك. كل إصابة بنقطة!": ["Tap Throw and hit the others. A point per hit!", "Touche Lance et vise les autres. Un point par tir réussi !", "Toca Lanza y dales a los demás. ¡Un punto por acierto!", "At'a bas ve diğerlerini vur. Her isabet bir puan!"],
"الحيط الماشي": ["Moving Walls", "Murs mobiles", "Muros móviles", "Yürüyen Duvar"],
"الحيطان جاية عليك! مرّ من الفتحة، والحيط الواطي نُط فوقه.": ["Walls are coming! Go through the gap and jump the low ones.", "Les murs arrivent ! Passe par le trou et saute les murs bas.", "¡Vienen los muros! Pasa por el hueco y salta los bajos.", "Duvarlar geliyor! Boşluktan geç, alçaklardan atla."],
"سيارات التصادم": ["Bumper Cars", "Autos tamponneuses", "Autos de choque", "Çarpışan Arabalar"],
"سوق سيارتك واخبط الباقين برّا الحلبة! «بنزين» بيعطيك دفعة قوية.": ["Drive and knock the others out of the ring! Boost gives you a strong push.", "Conduis et éjecte les autres de la piste ! Turbo te propulse.", "¡Conduce y saca a los demás de la pista! Turbo te da un empujón.", "Sür ve diğerlerini pistten at! Gaz sana güçlü bir itiş verir."],
"بنزين": ["Boost", "Turbo", "Turbo", "Gaz"],
"وادي الصخور": ["Boulder Valley", "Vallée des rochers", "Valle de rocas", "Kaya Vadisi"],
"اطلع على الوادي والصخور نازلة عليك! ابعد عن طريقها.": ["Climb the valley while boulders roll at you! Stay out of their way.", "Remonte la vallée pendant que les rochers dévalent ! Écarte-toi.", "Sube por el valle mientras ruedan rocas. ¡Apártate!", "Kayalar üstüne yuvarlanırken vadiyi çık! Yollarından çekil."],
"جسر الزجاج": ["Glass Bridge", "Pont de verre", "Puente de cristal", "Cam Köprü"],
"في كل صف لوح زجاج بيتحمّل ولوح بينكسر. احزر، وتعلّم من غلط غيرك!": ["In each row one pane holds and one breaks. Guess, and learn from others' mistakes!", "À chaque rangée, une vitre tient et l'autre casse. Devine, et apprends des erreurs des autres !", "En cada fila un cristal aguanta y otro se rompe. ¡Adivina y aprende de los demás!", "Her sırada bir cam dayanır, biri kırılır. Tahmin et, başkalarının hatasından öğren!"],
"الصحن الدوّار": ["Spinning Plate", "Plateau tournant", "Plato giratorio", "Dönen Tabak"],
"الصحن بيلف فيك وبيقلب اتجاهه! نُط عن السيخ الثابت ولا تطير برّا.": ["The plate spins and changes direction! Jump the fixed skewer and don't fly off.", "Le plateau tourne et change de sens ! Saute la broche fixe et ne t'envole pas.", "El plato gira y cambia de sentido. ¡Salta el pincho fijo y no salgas volando!", "Tabak döner ve yön değiştirir! Sabit şişin üstünden atla, dışarı uçma."],
"وين الكنز؟": ["Where's the Treasure?", "Où est le trésor ?", "¿Dónde está el tesoro?", "Hazine Nerede?"],
"احفر البلاط: أحمر يعني قريب، وأزرق يعني بعيد. أول من يلاقي الكنز بياخذ النقطة!": ["Dig the tiles: red is close, blue is far. First to find the treasure gets the point!", "Creuse les dalles : rouge = proche, bleu = loin. Le premier au trésor marque !", "Cava: rojo es cerca, azul es lejos. ¡El primero en hallar el tesoro puntúa!", "Karoları kaz: kırmızı yakın, mavi uzak. Hazineyi ilk bulan puanı alır!"],
"احفر": ["Dig", "Creuse", "Cava", "Kaz"],
"شد الحبل": ["Tug of War", "Tir à la corde", "Tira y afloja", "Halat Çekme"],
"فريقان على حبل واحد! اضغط «اسحب» بأسرع ما عندك. مرتين بتفوزوا.": ["Two teams, one rope! Tap Pull as fast as you can. Win twice to take it.", "Deux équipes, une corde ! Touche Tire le plus vite possible. Deux manches gagnantes.", "¡Dos equipos, una cuerda! Toca Tira lo más rápido posible. Gana dos veces.", "İki takım, tek halat! Çek'e olabildiğince hızlı bas. İki kez kazanan alır."],
"اسحب": ["Pull", "Tire", "Tira", "Çek"],
"الدودة": ["Snake Trails", "Le serpent", "La serpiente", "Yılan İzi"],
"بتركض لحالك وبتترك وراك لون. معك 3 أرواح، وكل دعسة على لون بتخسّرك وحدة. نُط لتعبر الخط!": ["You run nonstop and leave a colour trail. 3 lives: stepping on a trail costs one. Jump to cross!", "Tu cours sans arrêt en laissant une trace. 3 vies : marcher sur une trace en coûte une. Saute pour passer !", "Corres sin parar y dejas un rastro. 3 vidas: pisar un rastro te quita una. ¡Salta para cruzar!", "Durmadan koşar, renk izi bırakırsın. 3 can: ize basmak bir can götürür. Geçmek için atla!"],
"اقطع الشارع": ["Cross the Road", "Traverse la rue", "Cruza la calle", "Yolu Geç"],
"اقطع الشارع قبل الكل! التكاسي ما بتوقف لحدا، والرصيف أمان.": ["Cross before everyone else! Taxis stop for nobody; pavements are safe.", "Traverse avant tout le monde ! Les taxis ne s'arrêtent pas ; les trottoirs sont sûrs.", "¡Cruza antes que nadie! Los taxis no paran; las aceras son seguras.", "Herkesten önce geç! Taksiler kimse için durmaz; kaldırım güvenli."],
"لقى الكنز!": ["Treasure found!", "Trésor trouvé !", "¡Tesoro encontrado!", "Hazine bulundu!"],
"ملك الدفش": ["Push king", "Roi de la bousculade", "Rey del empujón", "İtme kralı"],
"نطّاط الحارة": ["Top jumper", "Roi du saut", "Rey del salto", "Zıplama ustası"],
"ما بيوقف مكانه": ["Never stops", "Jamais immobile", "No para nunca", "Hiç durmaz"],
"أكثر واحد طلع": ["Out the most", "Le plus éliminé", "El más eliminado", "En çok elenen"],
"الكل مستلمه": ["Everyone's target", "Cible de tous", "Blanco de todos", "Herkesin hedefi"],
"عالية": ["High", "Haute", "Alta", "Yüksek"],
"خفيفة": ["Light", "Légère", "Ligera", "Hafif"],
"📳 اهتزاز": ["📳 Vibration", "📳 Vibration", "📳 Vibración", "📳 Titreşim"],
"جودة الصورة": ["Graphics quality", "Qualité d'image", "Calidad gráfica", "Grafik kalitesi"],
"تعابير": ["Reactions", "Réactions", "Reacciones", "Tepkiler"],
"أسرع واحد": ["Fastest Wins", "Le plus rapide", "El más rápido", "En hızlı kazanır"],
"الكل ضد الكل: اكتب الجواب قبلهم": ["Free-for-all: type it first", "Chacun pour soi : écris en premier", "Todos contra todos: escribe primero", "Herkes tek: önce sen yaz"],
"ينزل نفس السؤال عند الكل بنفس اللحظة.": ["Everyone gets the same question at once.", "Tout le monde reçoit la même question en même temps.", "Todos reciben la misma pregunta a la vez.", "Herkes aynı soruyu aynı anda görür."],
"اكتب الجواب بسرعة. الغلط لا يخصم، جرّب مرة ثانية.": ["Type the answer fast. Mistakes cost nothing, try again.", "Écris vite. Une erreur ne coûte rien, réessaie.", "Escribe rápido. Fallar no resta, prueba otra vez.", "Hızlı yaz. Yanlış puan götürmez, tekrar dene."],
"الأول 100 نقطة، والثاني 75، والثالث 55، والرابع 40، والخامس 30.": ["1st gets 100, then 75, 55, 40 and 30.", "1er : 100 points, puis 75, 55, 40 et 30.", "1.º: 100 puntos, luego 75, 55, 40 y 30.", "1. 100 puan, sonra 75, 55, 40 ve 30."],
"أول ما يجاوب واحد، يبقى للباقين 8 ثوانٍ فقط.": ["After the first right answer, the rest have 8 seconds.", "Après la première bonne réponse, il reste 8 secondes.", "Tras el primer acierto quedan 8 segundos.", "İlk doğru cevaptan sonra 8 saniye kalır."],
"اكتب الجواب هنا": ["Type the answer here", "Écris la réponse ici", "Escribe la respuesta", "Cevabı buraya yaz"],
"ما بعرف": ["Skip", "Passer", "Paso", "Geç"],
"ما عرف": ["Skipped", "Passé", "Pasó", "Geçti"],
"جهّز حالك": ["Get ready", "Prépare-toi", "Prepárate", "Hazırlan"],
"اضغط على الخانة وجهّز الكيبورد 👇": ["Tap the box to open your keyboard 👇", "Touche la case pour ouvrir le clavier 👇", "Toca la casilla para abrir el teclado 👇", "Klavyeyi açmak için kutuya dokun 👇"],
"قريب جداً! 🔥": ["So close! 🔥", "Presque ! 🔥", "¡Casi! 🔥", "Çok yakın! 🔥"],
"لا 😅 جرّب مرة ثانية": ["No 😅 try again", "Non 😅 réessaie", "No 😅 otra vez", "Hayır 😅 tekrar dene"],
"غلط، كمّل!": ["Wrong, keep going!", "Faux, continue !", "¡Mal, sigue!", "Yanlış, devam!"],
"مش هي!": ["Not that!", "Pas ça !", "¡Esa no!", "O değil!"],
"صح! ⚡": ["Correct! ⚡", "Juste ! ⚡", "¡Correcto! ⚡", "Doğru! ⚡"],
"ولا يهمك، الجاي إلك": ["No worries, get the next one", "Pas grave, la suivante est pour toi", "Tranquilo, la próxima es tuya", "Boş ver, sıradaki senin"],
"الأسرع": ["Fastest", "Le plus rapide", "Más rápido", "En hızlı"],
"ما حدا عرفها 😅": ["Nobody got it 😅", "Personne n'a trouvé 😅", "Nadie acertó 😅", "Kimse bilemedi 😅"],
"البقاء": ["Last Standing", "Dernier debout", "El último en pie", "Son Kalan"],
"قرص السكر": ["Sugar Cookie", "Le biscuit", "La galleta", "Şeker kurabiyesi"],
"مرّر إصبعك على خط الشكل لتقصّه. على مهلك! إذا طلعت عن الخط أو أسرعت بينكسر القرص.": ["Trace the shape with your finger. Go slow: slip off the line or rush and it cracks.", "Suis la forme du doigt. Doucement : si tu dérapes ou te presses, il casse.", "Sigue la forma con el dedo. Despacio: si te sales o corres, se rompe.", "Şekli parmağınla çiz. Yavaş ol: çizgiden çıkar ya da acele edersen kırılır."],
"كل جولة لعبة من ألعاب الحارة: صنم، قرص السكر، شد الحبل، وجسر الزجاج.": ["Each round is a street game: statues, sugar cookie, tug of war, glass bridge.", "Chaque manche est un jeu de rue : statues, biscuit, tir à la corde, pont de verre.", "Cada ronda es un juego de calle: estatuas, galleta, cuerda y puente de cristal.", "Her tur bir sokak oyunu: heykel, kurabiye, halat, cam köprü."],
"الأضعف بكل جولة بيطلع وبيصير يتفرج.": ["The weakest each round is out and watches.", "Le plus faible de chaque manche est éliminé.", "El más flojo de cada ronda queda fuera.", "Her turun en zayıfı elenir."],
"النهائي على الصينية، وآخر واحد واقف هو الملك 👑": ["The final is on the tray. Last one standing is king 👑", "La finale est sur le plateau. Le dernier debout est roi 👑", "La final es en la bandeja. El último en pie es el rey 👑", "Final tepside. Son kalan kral 👑"],
"الأضعف بهالجولة بيطلع": ["Weakest one is out", "Le plus faible sort", "El más flojo sale", "En zayıf elenir"],
"🏁 النهائي!": ["🏁 The final!", "🏁 La finale !", "🏁 ¡La final!", "🏁 Final!"],
"❌ طلع من اللعبة": ["❌ Eliminated", "❌ Éliminé", "❌ Eliminado", "❌ Elendi"],
"الكل كمّل!": ["Everyone survives!", "Tout le monde continue !", "¡Todos siguen!", "Herkes devam!"],
"حظ أوفر، شجّع الباقين": ["Unlucky, cheer the rest on", "Pas de chance, encourage les autres", "Mala suerte, anima al resto", "Şanssızlık, diğerlerini destekle"],
"✅ إنت لسا باللعبة": ["✅ You are still in", "✅ Tu es encore en jeu", "✅ Sigues en juego", "✅ Hâlâ oyundasın"],
"آخر واحد واقف": ["Last one standing", "Dernier debout", "El último en pie", "Son kalan"],
"لعبت «البقاء»: آخر واحد واقف بيربح. تتحداني؟": ["I played Last Standing. Can you beat me?", "J'ai joué à Dernier debout. Tu me défies ?", "Jugué a El último en pie. ¿Me retas?", "Son Kalan oynadım. Var mısın?"],
"اسحب يمين الشاشة لتلف الكاميرا، و🎥 لتغيّر المنظور": ["Drag the right side to turn the camera, 🎥 changes the view", "Glisse à droite pour tourner la caméra, 🎥 change la vue", "Arrastra a la derecha para girar la cámara, 🎥 cambia la vista", "Kamerayı çevirmek için sağı kaydır, 🎥 görünümü değiştirir"],
"بلياردو": ["Billiards", "Billard", "Billar", "Bilardo"],
"اختر نمط المباراة": ["Pick the match type", "Choisis le type de match", "Elige el tipo de partida", "Maç türünü seç"],
"نمط المباراة": ["Match type", "Type de match", "Tipo de partida", "Maç türü"],
"1 ضد 1": ["1 vs 1", "1 vs 1", "1 vs 1", "1'e 1"],
"1 ضد 2": ["1 vs 2", "1 vs 2", "1 vs 2", "1'e 2"],
"2 ضد 2": ["2 vs 2", "2 vs 2", "2 vs 2", "2'ye 2"],
"3 ضد 3": ["3 vs 3", "3 vs 3", "3 vs 3", "3'e 3"],
"2 لاعبين": ["2 players", "2 joueurs", "2 jugadores", "2 oyuncu"],
"3 لاعبين": ["3 players", "3 joueurs", "3 jugadores", "3 oyuncu"],
"4 لاعبين": ["4 players", "4 joueurs", "4 jugadores", "4 oyuncu"],
"6 لاعبين": ["6 players", "6 joueurs", "6 jugadores", "6 oyuncu"],
"أنشئ غرفة خاصة لأصحابك": ["Create a private room", "Créer une salle privée", "Crear sala privada", "Özel oda kur"],
"ادخل": ["Join", "Entrer", "Entrar", "Gir"],
"كل اللاعبين ناس حقيقيين، والمباراة بتبدأ لما يكتمل العدد.": ["Everyone is a real person, and the match starts once the room is full.", "Tous les joueurs sont réels, le match commence quand la salle est pleine.", "Todos son personas reales y la partida empieza con la sala llena.", "Herkes gerçek oyuncu, oda dolunca maç başlar."],
"فريق إله الكرات السادة (1-7)، والثاني المخططة (9-15). أول كرة بتدخل بتحدد.": ["One team gets solids (1-7), the other stripes (9-15). The first ball potted decides.", "Une équipe a les pleines (1-7), l'autre les rayées (9-15). La première bille rentrée décide.", "Un equipo lleva las lisas (1-7) y el otro las rayadas (9-15). Decide la primera bola metida.", "Bir takım düz (1-7), diğeri çizgili (9-15). İlk giren top belirler."],
"اسحب على الشاشة لتصوّب، ونزّل مقبض القوة واتركه لتضرب.": ["Drag the screen to aim, then pull the power handle down and let go to shoot.", "Glisse pour viser, tire la poignée de force et relâche pour jouer.", "Arrastra para apuntar, baja el control de fuerza y suéltalo para tirar.", "Nişan için ekranı kaydır, güç kolunu çekip bırak."],
"دخّلت كرة إلك؟ كمّل. ما دخّلت؟ الدور للفريق الثاني.": ["Potted one of yours? Keep going. Missed? The other team plays.", "Une bille à toi rentrée ? Continue. Ratée ? À l'autre équipe.", "¿Metiste una tuya? Sigues. ¿Fallaste? Juega el otro equipo.", "Kendi topunu soktun mu? Devam. Kaçırdın mı? Sıra diğer takımda."],
"خلصوا كراتكم؟ دخّلوا السوداء 8 واربحوا. وإذا دخلت بدري بتخسروا.": ["All yours potted? Sink the black 8 to win. Pot it early and you lose.", "Tout rentré ? Mets la noire 8 pour gagner. Trop tôt, c'est perdu.", "¿Todas dentro? Mete la negra 8 y ganas. Si entra antes, pierdes.", "Hepsi girdi mi? Siyah 8'i sok ve kazan. Erken girerse kaybedersin."],
"الكود 6 خانات وأوله صفر": ["The code has 6 characters and starts with 0", "Le code a 6 caractères et commence par 0", "El código tiene 6 caracteres y empieza por 0", "Kod 6 haneli ve 0 ile başlar"],
"الغرفة مكتملة": ["The room is full", "La salle est pleine", "La sala está llena", "Oda dolu"],
"رمز الدعوة": ["Invite code", "Code d'invitation", "Código de invitación", "Davet kodu"],
"ادعُ أصحابك عبر واتساب": ["Invite friends on WhatsApp", "Inviter via WhatsApp", "Invitar por WhatsApp", "WhatsApp'tan davet et"],
"توزيع الفرق": ["Teams", "Équipes", "Equipos", "Takımlar"],
"✋ يدوي": ["✋ Manual", "✋ Manuel", "✋ Manual", "✋ Elle"],
"🎲 عشوائي": ["🎲 Random", "🎲 Au hasard", "🎲 Al azar", "🎲 Rastgele"],
"🎲 الفرق بتتوزع عشوائياً عند البداية": ["🎲 Teams are drawn at random at the start", "🎲 Équipes tirées au sort au début", "🎲 Los equipos se sortean al empezar", "🎲 Takımlar başta kurayla belirlenir"],
"شوط واحد": ["1 frame", "1 manche", "1 partida", "1 oyun"],
"شوطين": ["2 frames", "2 manches", "2 partidas", "2 oyun"],
"3 أشواط": ["3 frames", "3 manches", "3 partidas", "3 oyun"],
"وقت الضربة": ["Shot time", "Temps par coup", "Tiempo por tiro", "Vuruş süresi"],
"25 ثانية": ["25 s", "25 s", "25 s", "25 sn"],
"40 ثانية": ["40 s", "40 s", "40 s", "40 sn"],
"ننتظر لاعب...": ["Waiting for a player...", "En attente d'un joueur...", "Esperando jugador...", "Oyuncu bekleniyor..."],
"ننتظر لاعب واحد": ["Waiting for 1 more player", "Encore 1 joueur", "Falta 1 jugador", "1 oyuncu daha bekleniyor"],
"اكتمل العدد!": ["Everyone is here!", "Tout le monde est là !", "¡Ya están todos!", "Herkes burada!"],
"المباراة بتبدأ هلأ!": ["The match is starting!", "Le match commence !", "¡Empieza la partida!", "Maç başlıyor!"],
"ابدأ المباراة 🎱": ["Start the match 🎱", "Lancer le match 🎱", "Empezar la partida 🎱", "Maçı başlat 🎱"],
"بندوّر على لاعبين حقيقيين لنفس النمط. خلي الصفحة مفتوحة": ["Looking for real players for this match type. Keep the page open", "On cherche de vrais joueurs pour ce type de match. Garde la page ouverte", "Buscando jugadores reales para este tipo. Deja la página abierta", "Bu tür için gerçek oyuncu aranıyor. Sayfayı açık tut"],
"انقله للفريق الثاني": ["Move to the other team", "Changer d'équipe", "Cambiar de equipo", "Diğer takıma geçir"],
"تعال نلعب بلياردو!": ["Let's play billiards!", "Viens jouer au billard !", "¡Vamos a jugar al billar!", "Hadi bilardo oynayalım!"],
"دورك!": ["Your turn!", "À toi !", "¡Tu turno!", "Sıra sende!"],
"دورك، وحط البيضاء وين ما بدك": ["Your turn, place the cue ball anywhere", "À toi, place la blanche où tu veux", "Tu turno, coloca la blanca donde quieras", "Sıra sende, beyazı istediğin yere koy"],
"دورك تكسر!": ["You break!", "À toi de casser !", "¡Tú rompes!", "Açılış senin!"],
"بداية الشوط": ["The frame starts", "La manche commence", "Empieza la partida", "Oyun başlıyor"],
"إلكم السادة (1-7)": ["You are solids (1-7)", "Vous avez les pleines (1-7)", "Lleváis las lisas (1-7)", "Toplarınız düz (1-7)"],
"إلكم المخططة (9-15)": ["You are stripes (9-15)", "Vous avez les rayées (9-15)", "Lleváis las rayadas (9-15)", "Toplarınız çizgili (9-15)"],
"دخلت! 🎯": ["Potted! 🎯", "Rentrée ! 🎯", "¡Dentro! 🎯", "Girdi! 🎯"],
"البيضاء وقعت": ["Cue ball potted", "Blanche rentrée", "Entró la blanca", "Beyaz girdi"],
"ما لمست ولا كرة": ["No ball was hit", "Aucune bille touchée", "No tocó ninguna bola", "Hiçbir topa değmedi"],
"لمست السوداء أول": ["Black was hit first", "Noire touchée en premier", "Tocó la negra primero", "Önce siyaha değdi"],
"لمست كرة الخصم أول": ["Opponent's ball was hit first", "Bille adverse touchée en premier", "Tocó primero una bola rival", "Önce rakip topa değdi"],
"لازم تلمس السوداء أول": ["The black must be hit first", "Il faut toucher la noire en premier", "Hay que tocar la negra primero", "Önce siyaha değmeli"],
"ولا كرة لمست الحافة": ["No ball reached a cushion", "Aucune bille n'a touché la bande", "Ninguna bola tocó la banda", "Hiçbir top banda değmedi"],
"خلص الوقت": ["Time's up", "Temps écoulé", "Se acabó el tiempo", "Süre bitti"],
"السوداء رجعت مكانها": ["The black is back on its spot", "La noire est replacée", "La negra vuelve a su sitio", "Siyah yerine kondu"],
"دخّل السوداء!": ["Sank the black!", "La noire est rentrée !", "¡Metió la negra!", "Siyahı soktu!"],
"السوداء دخلت بالغلط": ["The black went in by mistake", "La noire est rentrée par erreur", "La negra entró por error", "Siyah yanlışlıkla girdi"],
"الفريق الثاني طلع من المباراة": ["The other team left", "L'autre équipe est partie", "El otro equipo se fue", "Diğer takım ayrıldı"],
"لسا ما تحددت": ["Not decided yet", "Pas encore décidé", "Sin decidir", "Henüz belli değil"],
"اسحب الكرة البيضاء لتحركها، وبعدها صوّب": ["Drag the cue ball to place it, then aim", "Glisse la blanche pour la placer, puis vise", "Arrastra la blanca para colocarla y apunta", "Beyazı sürükleyip yerleştir, sonra nişan al"],
"من فوق": ["From above", "Vue de dessus", "Desde arriba", "Üstten"],
"خلف العصا": ["Behind the cue", "Derrière la queue", "Detrás del taco", "Istakanın arkası"],
"ربحتوا المباراة!": ["You won the match!", "Match gagné !", "¡Ganasteis la partida!", "Maçı kazandınız!"],
"ربحتوا الشوط!": ["You won the frame!", "Manche gagnée !", "¡Ganasteis esta ronda!", "Oyunu kazandınız!"],
"فاز الفريق الأحمر": ["Red team wins", "L'équipe rouge gagne", "Gana el equipo rojo", "Kırmızı takım kazandı"],
"فاز الفريق الأزرق": ["Blue team wins", "L'équipe bleue gagne", "Gana el equipo azul", "Mavi takım kazandı"],
"الشوط لـالفريق الأحمر": ["Frame to the red team", "Manche à l'équipe rouge", "Ronda para el equipo rojo", "Oyun kırmızı takımın"],
"الشوط لـالفريق الأزرق": ["Frame to the blue team", "Manche à l'équipe bleue", "Ronda para el equipo azul", "Oyun mavi takımın"],
"مباراة ثانية 🎱": ["Play again 🎱", "Rejouer 🎱", "Otra partida 🎱", "Tekrar oyna 🎱"],
"بترجعوا للغرفة بعد لحظات": ["Back to the room in a moment", "Retour à la salle dans un instant", "Volvéis a la sala en un momento", "Birazdan odaya dönülecek"],
"فريقك رح ينقص لاعب إذا طلعت": ["Your team will be a player short if you leave", "Ton équipe perdra un joueur si tu pars", "Tu equipo perderá un jugador si sales", "Çıkarsan takımın bir kişi eksik kalır"],
"قوة الضربة": ["Shot power", "Force", "Fuerza", "Vuruş gücü"],
"مكان الضربة على الكرة": ["Where to hit the cue ball", "Point d'impact sur la blanche", "Punto de golpe en la blanca", "Beyazda vuruş noktası"],
"فرق ضد فرق، ناس حقيقيين": ["Team vs team, real players", "Équipe contre équipe, vrais joueurs", "Equipo contra equipo, gente real", "Takım takıma, gerçek oyuncular"],
"60 ثانية": ["60 s", "60 s", "60 s", "60 sn"],
"الصالة": ["Hall", "Salle", "Sala", "Salon"],
"الكلاسيكية": ["Classic", "Classique", "Clásica", "Klasik"],
"العصرية": ["Modern", "Moderne", "Moderna", "Modern"],
"الملكية": ["Royal", "Royale", "Real", "Kraliyet"],
"عشوائية": ["Random", "Au hasard", "Al azar", "Rastgele"],
"عصاك": ["Your cue", "Ta queue", "Tu taco", "Istakan"],
"خشب القيقب": ["Maple", "Érable", "Arce", "Akçaağaç"],
"خشب الورد": ["Rosewood", "Palissandre", "Palisandro", "Gül ağacı"],
"كربون": ["Carbon", "Carbone", "Carbono", "Karbon"],
"ذهبية": ["Gold", "Dorée", "Dorado", "Altın"],
"جودة الرسومات": ["Graphics quality", "Qualité graphique", "Calidad gráfica", "Grafik kalitesi"],
"خارقة": ["Ultra", "Ultra", "Ultra", "Ultra"],
"نجهّز الصالة...": ["Setting up the hall...", "Préparation de la salle...", "Preparando la sala...", "Salon hazırlanıyor..."],
"الجودة الجديدة بتشتغل لما تفتح اللعبة من جديد": ["The new quality starts when you reopen the game", "La nouvelle qualité s'applique à la réouverture du jeu", "La nueva calidad se aplica al volver a abrir el juego", "Yeni kalite oyunu yeniden açınca geçerli olur"],
"2D خفيفة": ["Light 2D", "2D légère", "2D ligera", "Hafif 2D"],
"سكة النغم": ["Rail Melody", "Rail Mélodie", "Tren Melodía", "Ray Melodisi"],
"ليلة شتا": ["Winter night", "Nuit d'hiver", "Noche de invierno", "Kış gecesi"],
"ليلة صحرا": ["Desert night", "Nuit du désert", "Noche del desierto", "Çöl gecesi"],
"اللحن": ["Melody", "Mélodie", "Melodía", "Melodi"],
"عدد الألحان": ["Melodies", "Mélodies", "Melodías", "Melodi sayısı"],
"أجراس الثلج": ["Jingle Bells", "Vive le vent", "Jingle Bells", "Jingle Bells"],
"نشيد الفرح": ["Ode to Joy", "Hymne à la joie", "Himno a la alegría", "Neşeye Övgü"],
"ملك الجبل": ["Mountain King", "Roi de la montagne", "Rey de la montaña", "Dağ Kralı"],
"إلى إليزا": ["Für Elise", "La lettre à Élise", "Para Elisa", "Für Elise"],
"كان كان": ["Can-can", "Cancan", "Cancán", "Kankan"],
"طيور الشتا": ["Shchedryk", "Shchedryk", "Shchedryk", "Shchedryk"],
"بيربونت": ["Pierpont", "Pierpont", "Pierpont", "Pierpont"],
"بيتهوفن": ["Beethoven", "Beethoven", "Beethoven", "Beethoven"],
"غريغ": ["Grieg", "Grieg", "Grieg", "Grieg"],
"أوفنباخ": ["Offenbach", "Offenbach", "Offenbach", "Offenbach"],
"ليونتوفيتش": ["Leontovych", "Leontovytch", "Leontóvich", "Leontoviç"],
"العب وحدك 🚂": ["Play solo 🚂", "Jouer seul 🚂", "Jugar solo 🚂", "Tek oyna 🚂"],
"أعلى نتيجة إلك:": ["Your best:", "Ton record :", "Tu récord:", "Rekorun:"],
"اسحب يمين أو يسار لتبدّل السكة. وكبسة على أي جهة بتمشي كمان.": ["Swipe left or right to switch tracks. Tapping a side works too.", "Glisse à gauche ou à droite pour changer de voie. Toucher un côté marche aussi.", "Desliza a los lados para cambiar de vía. También vale tocar un lado.", "Ray değiştirmek için sağa sola kaydır. Kenara dokunmak da olur."],
"امشِ فوق اللوح المضوي: كل لوح نغمة، وإنت بتعزف اللحن.": ["Ride over the glowing plates: each one is a note, and you play the tune.", "Passe sur les plaques lumineuses : chacune est une note, tu joues l'air.", "Pasa sobre las placas brillantes: cada una es una nota y tú tocas la melodía.", "Parlayan plakaların üstünden geç: her biri bir nota, melodiyi sen çalarsın."],
"انتبه من الحواجز والعربات والحفر والغزلان والقطار المقابل. إلك 3 قلوب.": ["Watch for barriers, wagons, holes, deer and oncoming trains. You have 3 hearts.", "Attention aux barrières, wagons, trous, cerfs et trains en face. Tu as 3 cœurs.", "Cuidado con vallas, vagones, huecos, ciervos y trenes de frente. Tienes 3 corazones.", "Engellere, vagonlara, çukurlara, geyiklere ve karşı trene dikkat. 3 kalbin var."],
"كل 10 نغمات ورا بعض بتزيد النقاط، وكل 40 بترجعلك قلب.": ["Every 10 notes in a row raise your points, every 40 give a heart back.", "10 notes d'affilée augmentent les points, 40 rendent un cœur.", "Cada 10 notas seguidas suben los puntos, cada 40 devuelven un corazón.", "Art arda her 10 nota puanı artırır, her 40 nota bir kalp verir."],
"كل ما زاد اللاعبين زادت المسارات، لحد 10.": ["More players means more tracks, up to 10.", "Plus de joueurs, plus de voies, jusqu'à 10.", "Más jugadores, más vías, hasta 10.", "Oyuncu arttıkça ray artar, en fazla 10."],
"الكود 6 خانات وأوله 1": ["The code has 6 characters and starts with 1", "Le code a 6 caractères et commence par 1", "El código tiene 6 caracteres y empieza por 1", "Kod 6 haneli ve 1 ile başlar"],
"🌐 لاعبين عشوائيين": ["🌐 Random players", "🌐 Joueurs au hasard", "🌐 Jugadores al azar", "🌐 Rastgele oyuncular"],
"انطلقوا 🚂": ["Let's go 🚂", "En route 🚂", "¡En marcha! 🚂", "Kalkıyoruz 🚂"],
"راح الكومبو!": ["Combo lost!", "Combo perdu !", "¡Combo perdido!", "Kombo gitti!"],
"طلعت عن السكة! 💥": ["Off the rails! 💥", "Déraillé ! 💥", "¡Descarrilaste! 💥", "Raydan çıktın! 💥"],
"تفرّج على أصحابك": ["Watch your friends", "Regarde tes amis", "Mira a tus amigos", "Arkadaşlarını izle"],
"رقم قياسي جديد!": ["New record!", "Nouveau record !", "¡Nuevo récord!", "Yeni rekor!"],
"خلصت الرحلة": ["Journey over", "Voyage terminé", "Fin del viaje", "Yolculuk bitti"],
"كمّلت اللحن!": ["Melody complete!", "Mélodie terminée !", "¡Melodía completa!", "Melodi tamam!"],
"إنت الأول!": ["You came first!", "Tu es premier !", "¡Eres el primero!", "Birincisin!"],
"نتيجة اللحن": ["Melody result", "Résultat", "Resultado", "Melodi sonucu"],
"رحلة ثانية 🚂": ["Another ride 🚂", "Encore un tour 🚂", "Otro viaje 🚂", "Bir tur daha 🚂"],
"رجوع": ["Back", "Retour", "Volver", "Geri"],
"اللي بعده أسرع، جهّز حالك": ["The next one is faster, get ready", "Le suivant est plus rapide, prépare-toi", "El siguiente es más rápido, prepárate", "Sıradaki daha hızlı, hazır ol"],
"اللحن الجاي بعد لحظات": ["Next melody in a moment", "Prochaine mélodie bientôt", "La siguiente melodía en un momento", "Sıradaki melodi birazdan"],
"تعال نلعب «سكة النغم»!": ["Let's play Rail Melody!", "Viens jouer à Rail Mélodie !", "¡Vamos a jugar a Tren Melodía!", "Hadi Ray Melodisi oynayalım!"],
"الملعب كامل": ["Whole arena", "Toute l'arène", "Arena completa", "Tüm saha"],
"كاميرا بتلحقك": ["Follow camera", "Caméra qui te suit", "Cámara que te sigue", "Takip kamerası"],
"كاميرا خلفك": ["Camera behind you", "Caméra derrière toi", "Cámara detrás de ti", "Arkandan kamera"],
"بتدخل معهم الجولة الجاية": ["You join next round", "Tu entres au prochain tour", "Entras en la próxima ronda", "Sonraki turda giriyorsun"],
"إذا خرجت، بيستلم الغرفة واحد من أصحابك وبيكمّلوا": ["If you leave, a friend takes over the room and they keep playing", "Si tu quittes, un ami reprend la salle et ils continuent", "Si sales, un amigo toma la sala y siguen jugando", "Çıkarsan odayı bir arkadaşın devralır, oyun sürer"],
"طلع صاحب الغرفة، وصرت إنت صاحبها. بنكمّل هلأ...": ["The host left, so you are the host now. Continuing...", "L'hôte est parti, tu le remplaces. On continue...", "El anfitrión salió; ahora eres tú. Seguimos...", "Oda sahibi çıktı, artık sensin. Devam ediyoruz..."],
"طلع صاحب الغرفة، وصرت إنت صاحبها": ["The host left, so you are the host now", "L'hôte est parti, tu le remplaces", "El anfitrión salió; ahora eres tú", "Oda sahibi çıktı, artık sensin"],
"طلعوا الباقين، استنّى حدا يرجع": ["Everyone else left. Wait for someone to return", "Les autres sont partis. Attends un retour", "Los demás salieron. Espera a que alguien vuelva", "Diğerleri çıktı. Birinin dönmesini bekle"],
"استنّى حدا يرجع، أو ابعت الكود لأصحابك": ["Wait for someone to return, or send friends the code", "Attends un retour ou envoie le code", "Espera a que alguien vuelva o envía el código", "Birinin dönmesini bekle ya da kodu gönder"],
"كاميرا قريبة": ["Close camera", "Caméra proche", "Cámara cercana", "Yakın kamera"],
"كاميرا بعيدة": ["Far camera", "Caméra éloignée", "Cámara lejana", "Uzak kamera"],
"الكاميرا": ["Camera", "Caméra", "Cámara", "Kamera"],
"في الهواء اضغط «نُط» مرة ثانية لتنزلق للأمام": ["In the air, tap Jump again to dive forward", "En l'air, touche encore Saute pour plonger", "En el aire, toca Salta otra vez para lanzarte", "Havada tekrar Zıpla'ya bas, ileri dal"],
"الشيف": ["Chef", "Le chef", "El chef", "Şef"],
"الضابط": ["Officer", "L'agent", "El agente", "Polis"],
"الكابتن": ["Captain", "Le capitaine", "El capitán", "Kaptan"],
"الدكتورة": ["Doctor", "La docteure", "La doctora", "Doktor"],
"البطل": ["Hero", "Le héros", "El héroe", "Kahraman"],
"الجدّ": ["Grandpa", "Papi", "El abuelo", "Dede"],
"المزارع": ["Farmer", "Le fermier", "El granjero", "Çiftçi"],
"النجمة": ["Star", "La star", "La estrella", "Yıldız"],
"هوش الجاج": ["Chicken Chase", "Attrape-poules", "Caza de gallinas", "Tavuk Kovalamaca"],
"الجاج فلت! امسك أكثر عدد. الذهبية بثلاثة.": ["The chickens are loose! Catch the most. Gold counts as three.", "Les poules se sont échappées ! Attrapes-en le plus. La dorée vaut trois.", "¡Las gallinas escaparon! Atrapa más. La dorada vale tres.", "Tavuklar kaçtı! En çoğunu yakala. Altın olan üç sayılır."],
"الثور الهايج": ["Angry Bull", "Taureau furieux", "Toro furioso", "Kızgın Boğa"],
"الخط الأحمر يعني الثور جاي! ابعد عن طريقه.": ["The red line means the bull is coming! Get out of its way.", "La ligne rouge annonce le taureau ! Écarte-toi.", "La línea roja avisa del toro. ¡Apártate!", "Kırmızı çizgi boğa geliyor demek! Yolundan çekil."],
"وصّل المنسف": ["Mansaf Delivery", "Livraison de mansaf", "Reparte el mansaf", "Mansaf Servisi"],
"خذ سدر من المطبخ بالنص ووصّله للطاولة. إذا اندفشت بيوقع منك!": ["Take a tray from the middle kitchen to a table. Get pushed and you drop it!", "Prends un plateau au centre et porte-le à une table. Poussé, tu le lâches !", "Lleva una bandeja del centro a una mesa. ¡Si te empujan, se cae!", "Ortadaki mutfaktan tepsiyi masaya götür. İtilirsen düşer!"],
"مين الغريب؟": [
"Who's the Odd One?",
"Qui est l'intrus ?",
"¿Quién es el intruso?",
"Yabancı Kim?"
],
"جواب الناس": [
"Popular Answer",
"Réponse populaire",
"Respuesta popular",
"Popüler Cevap"
],
"حروف مبعثرة": [
"Word Scramble",
"Lettres mêlées",
"Letras revueltas",
"Karışık Harfler"
],
"على راسك": [
"On My Head",
"Sur ton front",
"En tu frente",
"Alnında Ne Var?"
],
"لو خيّروك": [
"Would You Rather",
"Tu préfères ?",
"¿Qué prefieres?",
"Hangisini Seçersin?"
],
"إنسان حيوان جماد": [
"Name, Animal, Thing",
"Le petit bac",
"Tutti frutti",
"İsim Şehir Hayvan"
],
"أين هذا المكان؟": [
"Where Is This?",
"C'est où ?",
"¿Dónde es esto?",
"Burası Neresi?"
],
"ارسم وخمّن": [
"Draw & Guess",
"Dessine et devine",
"Dibuja y adivina",
"Çiz ve Tahmin Et"
],
"تحدي المعلومات": [
"Trivia Challenge",
"Défi culture",
"Reto de trivia",
"Bilgi Yarışması"
],
"مين فينا؟": [
"Which One of Us?",
"Qui de nous ?",
"¿Quién de nosotros?",
"Hangimiz?"
],
"أعلى ولا أقل؟": [
"Higher or Lower?",
"Plus ou moins ?",
"¿Mayor o menor?",
"Yüksek mi Düşük mü?"
],
"رقم اليوم": [
"Number of the Day",
"Nombre du jour",
"Número del día",
"Günün Sayısı"
],
"العب مع العامة": [
"Play Online",
"Jouer en ligne",
"Jugar en línea",
"Çevrimiçi Oyna"
],
"طاخ طيخ": [
"Laser Tag",
"Laser Tag",
"Laser Tag",
"Laser Tag"
],
"خمّن": [
"Khammen",
"Khammen",
"Khammen",
"Khammen"
],
"هاتف واحد": [
"One phone",
"Un téléphone",
"Un móvil",
"Tek telefon"
],
"وحدك أو أصحابك": [
"Solo or friends",
"Seul ou amis",
"Solo o con amigos",
"Tek / arkadaş"
],
"مع أصحابك": [
"With friends",
"Entre amis",
"Con amigos",
"Arkadaşlarla"
],
"وحدك": [
"Solo",
"Seul",
"Solo",
"Tek başına"
],
"الكل يرى نفس الكلمة، إلا واحداً: الغريب.": [
"Everyone sees the same word except one: the odd one.",
"Tous voient le même mot sauf un : l'intrus.",
"Todos ven la misma palabra menos uno: el intruso.",
"Biri hariç herkes aynı kelimeyi görür: yabancı."
],
"اسألوا بعضكم أسئلة عن الكلمة بدون أن تفضحوها.": [
"Ask each other about the word without giving it away.",
"Posez-vous des questions sur le mot sans le révéler.",
"Háganse preguntas sobre la palabra sin revelarla.",
"Kelimeyi ele vermeden birbirinize soru sorun."
],
"صوّتوا: مين الغريب؟ وهو يحاول أن يعرف الكلمة.": [
"Vote for the odd one, who tries to guess the word.",
"Votez pour l'intrus, qui tente de deviner le mot.",
"Voten al intruso, que intenta adivinar la palabra.",
"Yabancıyı oylayın. O da kelimeyi bulmaya çalışır."
],
"يظهر سؤال، وكل واحد يكتب جواباً.": [
"A question appears and everyone writes an answer.",
"Une question apparaît, chacun écrit sa réponse.",
"Sale una pregunta y cada uno escribe su respuesta.",
"Bir soru çıkar, herkes cevap yazar."
],
"كل صاحب كتب نفس جوابك يعطيك 50 نقطة.": [
"Each friend with the same answer gives you 50 points.",
"Chaque ami avec la même réponse te donne 50 points.",
"Cada amigo con tu misma respuesta te da 50 puntos.",
"Aynı cevabı yazan her arkadaş sana 50 puan verir."
],
"لا تكتب رأيك، بل توقّع جواب الأغلبية.": [
"Don't write your opinion. Predict the majority.",
"N'écris pas ton avis, devine celui de la majorité.",
"No escribas tu opinión, predice la de la mayoría.",
"Kendi fikrini değil, çoğunluğunkini tahmin et."
],
"اقرأ التلميح ورتّب الحروف لتكوّن الكلمة.": [
"Read the clue and arrange the letters.",
"Lis l'indice et remets les lettres en ordre.",
"Lee la pista y ordena las letras.",
"İpucunu oku, harfleri sırala."
],
"كلما أسرعت زادت نقاطك.": [
"The faster you are, the more points you get.",
"Plus tu es rapide, plus tu gagnes de points.",
"Cuanto más rápido, más puntos.",
"Ne kadar hızlıysan o kadar çok puan."
],
"ضع الهاتف على جبينك والشاشة نحو أصحابك.": [
"Hold the phone on your forehead, screen facing your friends.",
"Mets le téléphone sur ton front, écran vers tes amis.",
"Pon el móvil en tu frente, con la pantalla hacia tus amigos.",
"Telefonu alnına koy, ekran arkadaşlarına baksın."
],
"يشرحون لك الكلمة بدون أن يقولوها.": [
"They describe the word without saying it.",
"Ils décrivent le mot sans le dire.",
"Describen la palabra sin decirla.",
"Kelimeyi söylemeden anlatırlar."
],
"عرفتها؟ اضغط «صح». صعبة؟ اضغط «غيرها».": [
"Got it? Tap Correct. Too hard? Tap Skip.",
"Trouvé ? Touche Juste. Trop dur ? Touche Passer.",
"¿La sabes? Toca Correcto. ¿Difícil? Toca Pasar.",
"Bildin mi? Doğru'ya dokun. Zor mu? Geç'e dokun."
],
"يظهر خياران، وكل واحد يختار.": [
"Two options appear and everyone picks one.",
"Deux choix apparaissent, chacun choisit.",
"Salen dos opciones y cada uno elige.",
"İki seçenek çıkar, herkes birini seçer."
],
"نكشف من اختار ماذا.": [
"Then we reveal who picked what.",
"On révèle qui a choisi quoi.",
"Se revela quién eligió qué.",
"Kimin ne seçtiği açıklanır."
],
"إذا كنت مع الأغلبية تأخذ 50 نقطة.": [
"Side with the majority to get 50 points.",
"Avec la majorité, tu gagnes 50 points.",
"Con la mayoría ganas 50 puntos.",
"Çoğunluktaysan 50 puan alırsın."
],
"يظهر حرف، فاكتب إنساناً وحيواناً وجماداً ونباتاً وبلاداً تبدأ به.": [
"A letter appears. Write a person, animal, thing, plant and country starting with it.",
"Une lettre apparaît : écris un prénom, un animal, un objet, une plante et un pays.",
"Sale una letra: escribe nombre, animal, cosa, planta y país.",
"Bir harf çıkar: isim, hayvan, eşya, bitki ve ülke yaz."
],
"أول من ينهي الكل يضغط «خلصت!» فتتوقف الجولة للجميع.": [
"The first to finish taps Done! and the round stops for all.",
"Le premier à finir touche Fini ! et la manche s'arrête.",
"El primero en acabar toca ¡Listo! y la ronda termina.",
"İlk bitiren Bitti!'ye dokunur, tur herkes için durur."
],
"كلمة لم يكتبها غيرك 10 نقاط، والمكررة 5. وصاحب الغرفة يضغط على أي كلمة خاطئة ليلغيها.": [
"Unique words get 10 points, repeated ones 5. The host taps a wrong word to cancel it.",
"Mot unique : 10 points, répété : 5. L'hôte touche un mot faux pour l'annuler.",
"Palabra única: 10 puntos; repetida: 5. El anfitrión toca una palabra errónea para anularla.",
"Benzersiz kelime 10, tekrarlanan 5 puan. Oda sahibi yanlış kelimeye dokunup iptal eder."
],
"تظهر صورة مكان من العالم.": [
"You see a photo of a place in the world.",
"Une photo d'un lieu du monde apparaît.",
"Aparece la foto de un lugar del mundo.",
"Dünyadan bir yerin fotoğrafı çıkar."
],
"اختر المكان الصحيح، وكلما أسرعت زادت نقاطك.": [
"Pick the right place. Faster means more points.",
"Choisis le bon lieu. Plus vite, plus de points.",
"Elige el lugar correcto. Más rápido, más puntos.",
"Doğru yeri seç. Hızlı olan çok puan alır."
],
"كل جولة يرسم لاعب كلمة سرية.": [
"Each round, one player draws a secret word.",
"À chaque manche, un joueur dessine un mot secret.",
"En cada ronda un jugador dibuja una palabra secreta.",
"Her turda bir oyuncu gizli kelimeyi çizer."
],
"الباقون يكتبون تخميناتهم بسرعة.": [
"The others type their guesses quickly.",
"Les autres écrivent vite leurs réponses.",
"Los demás escriben rápido sus respuestas.",
"Diğerleri tahminlerini hızla yazar."
],
"الأسرع يأخذ نقاطاً أكثر، والرسام يأخذ 25 نقطة عن كل من عرف.": [
"Faster guesses earn more. The artist gets 25 points per correct guess.",
"Les plus rapides gagnent plus. Le dessinateur a 25 points par bonne réponse.",
"Los más rápidos ganan más. Quien dibuja gana 25 puntos por acierto.",
"Hızlı olan çok puan alır. Çizen, her doğru tahmin için 25 puan alır."
],
"سؤال وأربعة خيارات.": [
"One question, four options.",
"Une question, quatre choix.",
"Una pregunta, cuatro opciones.",
"Bir soru, dört seçenek."
],
"كلما أجبت أسرع زادت نقاطك.": [
"The faster you answer, the more points you get.",
"Plus tu réponds vite, plus tu gagnes de points.",
"Cuanto antes respondas, más puntos.",
"Ne kadar hızlı cevaplarsan o kadar çok puan."
],
"يظهر سؤال مثل: من أكثر واحد ممكن أن يتأخر؟": [
"A question appears, like: who is most likely to be late?",
"Une question apparaît : qui risque le plus d'être en retard ?",
"Sale una pregunta como: ¿quién llegará tarde?",
"Şöyle bir soru çıkar: En çok kim geç kalır?"
],
"صوّتوا على واحد منكم.": [
"Vote for one of you.",
"Votez pour l'un de vous.",
"Voten por uno de ustedes.",
"İçinizden birine oy verin."
],
"أكثر من جمع أصواتاً هو نجم السهرة.": [
"Whoever gets the most votes is the star of the night.",
"Celui qui a le plus de votes est la star de la soirée.",
"Quien tenga más votos es la estrella de la noche.",
"En çok oy alan gecenin yıldızı olur."
],
"يظهر اثنان، فاختر الأكبر أو الأعلى أو الأحدث.": [
"Two things appear. Pick the bigger, higher or newer one.",
"Deux choses apparaissent : choisis la plus grande, haute ou récente.",
"Salen dos cosas: elige la mayor, más alta o más reciente.",
"İki şey çıkar. Büyük, yüksek veya yeni olanı seç."
],
"وحدك: تكمل حتى أول خطأ.": [
"Solo: keep going until your first mistake.",
"Seul : continue jusqu'à la première erreur.",
"Solo: sigue hasta tu primer error.",
"Tek başına: ilk hataya kadar devam et."
],
"مع أصحابك: 10 جولات، والأسرع يربح أكثر.": [
"With friends: 10 rounds, faster wins more.",
"Entre amis : 10 manches, le plus rapide gagne plus.",
"Con amigos: 10 rondas, el más rápido gana más.",
"Arkadaşlarla: 10 tur, hızlı olan çok kazanır."
],
"خمّن الرقم في ست محاولات.": [
"Guess the number in six tries.",
"Devine le nombre en six essais.",
"Adivina el número en seis intentos.",
"Sayıyı altı denemede bul."
],
"بعد كل محاولة نقول لك: أعلى أو أقل.": [
"After each try we tell you: higher or lower.",
"Après chaque essai : plus ou moins.",
"Tras cada intento te decimos: mayor o menor.",
"Her denemeden sonra yüksek ya da düşük deriz."
],
"نفس الرقم لكل الناس اليوم، وغداً رقم جديد.": [
"Same number for everyone today, a new one tomorrow.",
"Le même nombre pour tous, un nouveau demain.",
"El mismo número para todos hoy, mañana otro.",
"Bugün herkese aynı sayı, yarın yenisi."
],
"كل الألعاب": [
"All games",
"Tous les jeux",
"Todos los juegos",
"Tüm oyunlar"
],
"خروج": [
"Exit",
"Quitter",
"Salir",
"Çıkış"
],
"اسمك": [
"Your name",
"Ton prénom",
"Tu nombre",
"Adın"
],
"أصحابك ينتظرونك": [
"Your friends are waiting",
"Tes amis t'attendent",
"Tus amigos te esperan",
"Arkadaşların bekliyor"
],
"اختر المجموعة": [
"Pick a category",
"Choisis une catégorie",
"Elige una categoría",
"Kategori seç"
],
"ابدأ": [
"Start",
"Commencer",
"Empezar",
"Başla"
],
"العب وحدك": [
"Play solo",
"Jouer seul",
"Jugar solo",
"Tek başına oyna"
],
"كل واحد من هاتفه": [
"Everyone on their own phone",
"Chacun sur son téléphone",
"Cada uno en su móvil",
"Herkes kendi telefonundan"
],
"كل واحد من هاتفه، 3 لاعبين أو أكثر": [
"Everyone on their own phone, 3 or more players",
"Chacun sur son téléphone, 3 joueurs ou plus",
"Cada uno en su móvil, 3 o más jugadores",
"Herkes kendi telefonundan, 3 veya daha fazla oyuncu"
],
"أنشئ غرفة": [
"Create a room",
"Créer une salle",
"Crear una sala",
"Oda kur"
],
"اكتب اسمك أولاً": [
"Enter your name first",
"Écris d'abord ton prénom",
"Escribe tu nombre primero",
"Önce adını yaz"
],
"لم يتم تحميل مكتبة الاتصال، تأكد من الإنترنت وحدّث الصفحة": [
"Couldn't load. Check your internet and refresh",
"Échec du chargement. Vérifie ta connexion et actualise",
"No se pudo cargar. Revisa tu internet y actualiza",
"Yüklenemedi. İnternetini kontrol edip yenile"
],
"لحظة من فضلك...": [
"One moment...",
"Un instant...",
"Un momento...",
"Bir saniye..."
],
"نجهّز أسئلة جديدة...": [
"Preparing new questions...",
"Préparation des questions...",
"Preparando preguntas...",
"Yeni sorular hazırlanıyor..."
],
"خرج بعض اللاعبين، فانتهت اللعبة": [
"Some players left, so the game ended",
"Des joueurs sont partis, la partie est finie",
"Salieron jugadores y la partida terminó",
"Bazı oyuncular çıktı, oyun bitti"
],
"جارٍ دخول الغرفة...": [
"Joining the room...",
"Connexion à la salle...",
"Entrando en la sala...",
"Odaya giriliyor..."
],
"صاحب الغرفة مش متصل هلأ، بننتظره...": ["The host is offline right now, waiting...", "L'hôte est hors ligne, on l'attend...", "El anfitrión no está conectado, esperando...", "Oda sahibi şu an bağlı değil, bekleniyor..."],
"📶 النت ضعيف: شغّلنا وضع التوفير حتى يبقى الصوت واضح": ["📶 Weak internet: saver mode keeps voices clear", "📶 Réseau faible : mode éco pour un son clair", "📶 Internet débil: modo ahorro para que se oiga claro", "📶 Zayıf internet: ses net kalsın diye tasarruf modu"],
"لم نجد الغرفة، تأكد أن صاحبها ما زال فاتحاً الصفحة": [
"Room not found. Make sure the host still has the page open",
"Salle introuvable. L'hôte doit garder la page ouverte",
"Sala no encontrada. El anfitrión debe tener la página abierta",
"Oda bulunamadı. Oda sahibinin sayfası açık olmalı"
],
"مشكلة في الاتصال، نحاول مرة أخرى...": [
"Connection problem, retrying...",
"Problème de connexion, nouvel essai...",
"Problema de conexión, reintentando...",
"Bağlantı sorunu, tekrar deneniyor..."
],
"الاتصال بطيء، نحاول مرة أخرى...": [
"Slow connection, retrying...",
"Connexion lente, nouvel essai...",
"Conexión lenta, reintentando...",
"Bağlantı yavaş, tekrar deneniyor..."
],
"انقطع الاتصال، نحاول العودة...": [
"Disconnected, reconnecting...",
"Déconnecté, reconnexion...",
"Desconectado, reconectando...",
"Bağlantı koptu, yeniden bağlanılıyor..."
],
"لم يعد الاتصال بعد، جرّب بعد قليل": [
"Not reconnected yet, try again shortly",
"Pas encore reconnecté, réessaie bientôt",
"Aún sin conexión, inténtalo en breve",
"Henüz bağlanılmadı, birazdan dene"
],
"جاهز": [
"Ready",
"Prêt",
"Listo",
"Hazır"
],
"غادر": [
"Left",
"Parti",
"Salió",
"Ayrıldı"
],
"ينتظر الجولة القادمة": [
"Waiting for next round",
"Attend la prochaine manche",
"Espera la próxima ronda",
"Sonraki turu bekliyor"
],
"يرسم 🎨": [
"Drawing 🎨",
"Dessine 🎨",
"Dibuja 🎨",
"Çiziyor 🎨"
],
"يكتب...": [
"Writing...",
"Écrit...",
"Escribe...",
"Yazıyor..."
],
"يفكر...": [
"Thinking...",
"Réfléchit...",
"Pensando...",
"Düşünüyor..."
],
"النتيجة النهائية": [
"Final result",
"Résultat final",
"Resultado final",
"Son sonuç"
],
"التالي": [
"Next",
"Suivant",
"Siguiente",
"Sonraki"
],
"التالي بعد لحظات...": [
"Next in a moment...",
"La suite dans un instant...",
"Sigue en un momento...",
"Birazdan devam..."
],
"لعبة جديدة بعد لحظات...": [
"New game in a moment...",
"Nouvelle partie dans un instant...",
"Nueva partida en un momento...",
"Birazdan yeni oyun..."
],
"ننتظر صاحب الغرفة ليكمل": [
"Waiting for the host to continue",
"En attente de l'hôte",
"Esperando al anfitrión",
"Oda sahibi bekleniyor"
],
"ننتظر صاحب الغرفة ليبدأ": [
"Waiting for the host to start",
"En attente du lancement par l'hôte",
"Esperando a que el anfitrión empiece",
"Oda sahibinin başlatması bekleniyor"
],
"نتيجتك": [
"Your score",
"Ton score",
"Tu puntuación",
"Skorun"
],
"رقم قياسي جديد! 🎉": [
"New record! 🎉",
"Nouveau record ! 🎉",
"¡Nuevo récord! 🎉",
"Yeni rekor! 🎉"
],
"لا أحد ربح هذه المرة 😅": [
"Nobody won this time 😅",
"Personne n'a gagné cette fois 😅",
"Nadie ganó esta vez 😅",
"Bu sefer kazanan yok 😅"
],
"العب مرة ثانية": [
"Play again",
"Rejouer",
"Jugar otra vez",
"Tekrar oyna"
],
"صاحب الغرفة يستطيع بدء لعبة جديدة": [
"The host can start a new game",
"L'hôte peut lancer une nouvelle partie",
"El anfitrión puede empezar otra partida",
"Oda sahibi yeni oyun başlatabilir"
],
"لعبة ثانية بنفس الغرفة": [
"Another game in this room",
"Un autre jeu dans cette salle",
"Otro juego en esta sala",
"Bu odada başka oyun"
],
"أخبر أصحابك": [
"Tell your friends",
"Dis-le à tes amis",
"Cuéntaselo a tus amigos",
"Arkadaşlarına söyle"
],
"دخلت في منتصف الجولة": [
"You joined mid-round",
"Tu arrives en pleine manche",
"Entraste a mitad de ronda",
"Tur ortasında girdin"
],
"ستلعب من الجولة القادمة": [
"You'll play from the next round",
"Tu joueras à la prochaine manche",
"Jugarás en la próxima ronda",
"Sonraki turda oynayacaksın"
],
"صح! 👏": [
"Correct! 👏",
"Juste ! 👏",
"¡Correcto! 👏",
"Doğru! 👏"
],
"ممتاز! 🔥": [
"Excellent! 🔥",
"Excellent ! 🔥",
"¡Excelente! 🔥",
"Mükemmel! 🔥"
],
"عبقري! 🧠": [
"Genius! 🧠",
"Génie ! 🧠",
"¡Genio! 🧠",
"Dahi! 🧠"
],
"انتهى الوقت ⏰": [
"Time's up ⏰",
"Temps écoulé ⏰",
"Se acabó el tiempo ⏰",
"Süre doldu ⏰"
],
"للأسف خطأ 😅": [
"Sorry, wrong 😅",
"Dommage, faux 😅",
"Lo siento, fallaste 😅",
"Maalesef yanlış 😅"
],
"قريبة... لا، ليست قريبة 😂": [
"Close... no, not close 😂",
"Presque... non, pas du tout 😂",
"Casi... no, para nada 😂",
"Yakın... yok, hiç değil 😂"
],
"وصل اختيارك، ننتظر الباقين": [
"Got your pick, waiting for the others",
"Choix reçu, on attend les autres",
"Elección recibida, esperando a los demás",
"Seçimin alındı, diğerleri bekleniyor"
],
"وصل صوتك، ننتظر الباقين": [
"Got your vote, waiting for the others",
"Vote reçu, on attend les autres",
"Voto recibido, esperando a los demás",
"Oyun alındı, diğerleri bekleniyor"
],
"وصل جوابك، ننتظر الباقين": [
"Got your answer, waiting for the others",
"Réponse reçue, on attend les autres",
"Respuesta recibida, esperando a los demás",
"Cevabın alındı, diğerleri bekleniyor"
],
"تمام، ننتظر الباقين": [
"OK, waiting for the others",
"OK, on attend les autres",
"Vale, esperando a los demás",
"Tamam, diğerleri bekleniyor"
],
"لا أصوات": [
"No votes",
"Aucun vote",
"Sin votos",
"Oy yok"
],
"جوابك": [
"Your answer",
"Ta réponse",
"Tu respuesta",
"Cevabın"
],
"كلمة واحدة أفضل": [
"One word is best",
"Un seul mot, de préférence",
"Mejor una sola palabra",
"Tek kelime daha iyi"
],
"أرسل": [
"Send",
"Envoyer",
"Enviar",
"Gönder"
],
"المرة القادمة 😉": [
"Next time 😉",
"La prochaine fois 😉",
"A la próxima 😉",
"Bir dahaki sefere 😉"
],
"كلمة خاطئة؟ اضغط عليها لتلغيها": [
"Wrong word? Tap it to cancel it",
"Mot faux ? Touche-le pour l'annuler",
"¿Palabra errónea? Tócala para anularla",
"Yanlış kelime mi? İptal için dokun"
],
"خلصت!": [
"Done!",
"Fini !",
"¡Listo!",
"Bitti!"
],
"إنسان": [
"Person",
"Prénom",
"Nombre",
"İsim"
],
"حيوان": [
"Animal",
"Animal",
"Animal",
"Hayvan"
],
"جماد": [
"Thing",
"Objet",
"Cosa",
"Eşya"
],
"نبات": [
"Plant",
"Plante",
"Planta",
"Bitki"
],
"بلاد": [
"Country",
"Pays",
"País",
"Ülke"
],
"لم يكتب شيئاً": [
"Wrote nothing",
"N'a rien écrit",
"No escribió nada",
"Hiçbir şey yazmadı"
],
"املأ كل الخانات أولاً": [
"Fill in every box first",
"Remplis d'abord toutes les cases",
"Rellena todas las casillas primero",
"Önce tüm kutuları doldur"
],
"امسح": [
"Clear",
"Effacer",
"Borrar",
"Sil"
],
"لا أعرفها": [
"I don't know",
"Je ne sais pas",
"No lo sé",
"Bilmiyorum"
],
"بدون كتابة حروف!": [
"No writing letters!",
"Sans écrire de lettres !",
"¡Sin escribir letras!",
"Harf yazmak yok!"
],
"عرفتها! 👏": [
"You got it! 👏",
"Trouvé ! 👏",
"¡Acertaste! 👏",
"Bildin! 👏"
],
"تخمينك": [
"Your guess",
"Ta réponse",
"Tu respuesta",
"Tahminin"
],
"ما هذا؟": [
"What is it?",
"C'est quoi ?",
"¿Qué es?",
"Bu ne?"
],
"الموضوع:": [
"Topic:",
"Thème :",
"Tema:",
"Konu:"
],
"أنت الغريب! 🤫": [
"You're the odd one! 🤫",
"Tu es l'intrus ! 🤫",
"¡Eres el intruso! 🤫",
"Yabancı sensin! 🤫"
],
"لا تعرف الكلمة. تظاهر أنك تعرفها وحاول أن تكتشفها": [
"You don't know the word. Pretend you do and try to find it",
"Tu ne connais pas le mot. Fais semblant et devine-le",
"No sabes la palabra. Finge y trata de descubrirla",
"Kelimeyi bilmiyorsun. Biliyormuş gibi yap ve bul"
],
"واحد منكم لا يعرف هذه الكلمة. لا تفضحها!": [
"One of you doesn't know this word. Don't give it away!",
"L'un de vous ne connaît pas ce mot. Ne le révèle pas !",
"Uno no conoce esta palabra. ¡No la reveles!",
"Biriniz bu kelimeyi bilmiyor. Ele verme!"
],
"دور الأسئلة": [
"Question order",
"Ordre des questions",
"Turno de preguntas",
"Soru sırası"
],
"ابدأوا التصويت": [
"Start voting",
"Lancer le vote",
"Empezar a votar",
"Oylamayı başlat"
],
"بعد الأسئلة يبدأ التصويت": [
"Voting starts after the questions",
"Le vote suit les questions",
"La votación va después de las preguntas",
"Sorulardan sonra oylama başlar"
],
"أنت الغريب: ما الكلمة؟": [
"You're the odd one: what's the word?",
"Tu es l'intrus : quel est le mot ?",
"Eres el intruso: ¿cuál es la palabra?",
"Yabancı sensin: Kelime ne?"
],
"اكشف النتيجة الآن": [
"Reveal the result now",
"Révéler le résultat",
"Revelar el resultado",
"Sonucu göster"
],
"الغريب هو": [
"The odd one is",
"L'intrus est",
"El intruso es",
"Yabancı"
],
"الكلمة:": [
"The word:",
"Le mot :",
"La palabra:",
"Kelime:"
],
"وعرف الكلمة أيضاً! 😎": [
"And guessed the word too! 😎",
"Et il a trouvé le mot ! 😎",
"¡Y además adivinó la palabra! 😎",
"Üstelik kelimeyi de bildi! 😎"
],
"ولم يعرف الكلمة 😅": [
"And didn't guess the word 😅",
"Et n'a pas trouvé le mot 😅",
"Y no adivinó la palabra 😅",
"Ve kelimeyi bilemedi 😅"
],
"كود الغرفة": [
"Room code",
"Code de la salle",
"Código de sala",
"Oda kodu"
],
"أرسل الرابط عبر واتساب": [
"Send the link on WhatsApp",
"Envoyer le lien sur WhatsApp",
"Enviar el enlace por WhatsApp",
"Bağlantıyı WhatsApp'tan gönder"
],
"تطبيقات أخرى أو نسخ الرابط": [
"Other apps or copy link",
"Autres applis ou copier le lien",
"Otras apps o copiar enlace",
"Diğer uygulamalar veya bağlantıyı kopyala"
],
"باركود الغرفة": [
"Room QR code",
"QR code de la salle",
"Código QR de la sala",
"Oda QR kodu"
],
"امسح الباركود وادخل الغرفة": [
"Scan the QR code to join the room",
"Scanne le QR code pour rejoindre la salle",
"Escanea el código QR para entrar en la sala",
"Odaya girmek için QR kodu tara"
],
"احفظ الباركود في الصور": [
"Save QR code to photos",
"Enregistrer le QR code dans les photos",
"Guardar el código QR en fotos",
"QR kodu fotoğraflara kaydet"
],
"اعرض الباركود": [
"Show QR code",
"Afficher le QR code",
"Mostrar código QR",
"QR kodu göster"
],
"أخفِ الباركود": [
"Hide QR code",
"Masquer le QR code",
"Ocultar código QR",
"QR kodu gizle"
],
"اللعبة": [
"Game",
"Jeu",
"Juego",
"Oyun"
],
"ابدأ اللعب": [
"Start playing",
"Commencer à jouer",
"Empezar a jugar",
"Oyuna başla"
],
"أبقِ صفحتك مفتوحة طوال اللعبة، لأن الغرفة تعمل من هاتفك": [
"Keep this page open during the game. The room runs on your phone",
"Garde cette page ouverte : la salle tourne sur ton téléphone",
"Mantén esta página abierta: la sala funciona en tu móvil",
"Oyun boyunca sayfayı açık tut. Oda senin telefonunda çalışıyor"
],
"تم النسخ، الصقه في أي تطبيق": [
"Copied. Paste it in any app",
"Copié. Colle-le où tu veux",
"Copiado. Pégalo en cualquier app",
"Kopyalandı. İstediğin yere yapıştır"
],
"تدخل فوراً مع أي شخص يلعب الآن.": [
"Join anyone who is playing right now.",
"Rejoins ceux qui jouent en ce moment.",
"Entra con quien esté jugando ahora.",
"Şu an oynayan herhangi biriyle oyna."
],
"الألعاب تتغير لوحدها: معلومات، أماكن، حروف، أعلى ولا أقل، ولو خيّروك.": [
"Games rotate: trivia, places, scramble, higher or lower, would you rather.",
"Les jeux changent : culture, lieux, lettres, plus ou moins, tu préfères.",
"Los juegos rotan: trivia, lugares, letras, mayor o menor, qué prefieres.",
"Oyunlar değişir: bilgi, yerler, harfler, yüksek-düşük, seçim."
],
"اسمك هنا مستعار:": [
"Your nickname here:",
"Ton pseudo ici :",
"Tu apodo aquí:",
"Buradaki takma adın:"
],
". لا كتابة ولا مايك مع الغرباء.": [
". No typing or mic with strangers.",
". Ni texte ni micro avec des inconnus.",
". Sin texto ni micro con desconocidos.",
". Yabancılarla yazışma ve mikrofon yok."
],
"ادخل والعب": [
"Join and play",
"Entrer et jouer",
"Entrar y jugar",
"Gir ve oyna"
],
"يتصل هاتفك مباشرة بهواتف اللاعبين.": [
"Your phone connects directly to other players' phones.",
"Ton téléphone se connecte directement à ceux des joueurs.",
"Tu móvil se conecta directamente con los de los jugadores.",
"Telefonun doğrudan diğer oyuncularınkine bağlanır."
],
"الخصوصية": [
"Privacy",
"Confidentialité",
"Privacidad",
"Gizlilik"
],
"نبحث عن لاعبين...": [
"Looking for players...",
"Recherche de joueurs...",
"Buscando jugadores...",
"Oyuncu aranıyor..."
],
"وجدنا لاعبين!": [
"Found players!",
"Joueurs trouvés !",
"¡Jugadores encontrados!",
"Oyuncu bulundu!"
],
"خرج صاحب الغرفة، نبحث عن غرفة ثانية...": [
"The host left, finding another room...",
"L'hôte est parti, recherche d'une autre salle...",
"El anfitrión salió, buscando otra sala...",
"Oda sahibi çıktı, başka oda aranıyor..."
],
"توقفت الغرفة، نبحث عن غرفة ثانية...": [
"The room stopped, finding another...",
"Salle interrompue, recherche d'une autre...",
"La sala se detuvo, buscando otra...",
"Oda durdu, başkası aranıyor..."
],
"أنت وحدك الآن، وأي شخص يدخل سينضم إليك مباشرة": [
"You're alone for now. Anyone who enters will join you",
"Tu es seul pour l'instant. Les prochains te rejoindront",
"Estás solo por ahora. Quien entre se unirá a ti",
"Şimdilik yalnızsın. Giren herkes sana katılacak"
],
"ضع الهاتف على جبينك": [
"Put the phone on your forehead",
"Mets le téléphone sur ton front",
"Pon el móvil en tu frente",
"Telefonu alnına koy"
],
"صح ✓": [
"Correct ✓",
"Juste ✓",
"Correcto ✓",
"Doğru ✓"
],
"غيرها": [
"Skip",
"Passer",
"Pasar",
"Geç"
],
"عرفت": [
"You got",
"Tu as trouvé",
"Acertaste",
"Bildiğin"
],
"الدور على غيرك": [
"Next player",
"Au suivant",
"Siguiente jugador",
"Sıradaki oyuncu"
],
"غيّر المجموعة": [
"Change category",
"Changer de catégorie",
"Cambiar categoría",
"Kategoriyi değiştir"
],
"خمّن!": [
"Guess!",
"Devine !",
"¡Adivina!",
"Tahmin et!"
],
"الجواب": [
"The answer",
"La réponse",
"La respuesta",
"Cevap"
],
"حظاً أوفر غداً 😅": [
"Better luck tomorrow 😅",
"Plus de chance demain 😅",
"Mejor suerte mañana 😅",
"Yarın bol şans 😅"
],
"شارك نتيجتك": [
"Share your result",
"Partage ton résultat",
"Comparte tu resultado",
"Sonucunu paylaş"
],
"رقم جديد غداً": [
"New number tomorrow",
"Nouveau nombre demain",
"Nuevo número mañana",
"Yarın yeni sayı"
],
"السنة": [
"Year",
"Année",
"Año",
"Yıl"
],
"اكتب رقماً صحيحاً": [
"Enter a valid number",
"Écris un nombre valide",
"Escribe un número válido",
"Geçerli bir sayı yaz"
],
"🎯 أصبت": [
"🎯 Hit",
"🎯 Touché",
"🎯 Acertaste",
"🎯 İsabet"
],
"⬆️ أعلى": [
"⬆️ Higher",
"⬆️ Plus haut",
"⬆️ Más alto",
"⬆️ Daha yüksek"
],
"⬇️ أقل": [
"⬇️ Lower",
"⬇️ Plus bas",
"⬇️ Más bajo",
"⬇️ Daha düşük"
],
"⬆️ أعلى، قريب جداً 🔥": [
"⬆️ Higher, very close 🔥",
"⬆️ Plus haut, tout près 🔥",
"⬆️ Más alto, muy cerca 🔥",
"⬆️ Daha yüksek, çok yakın 🔥"
],
"⬇️ أقل، قريب جداً 🔥": [
"⬇️ Lower, very close 🔥",
"⬇️ Plus bas, tout près 🔥",
"⬇️ Más bajo, muy cerca 🔥",
"⬇️ Daha düşük, çok yakın 🔥"
],
"🎯 أصبت، قريب جداً 🔥": [
"🎯 Hit",
"🎯 Touché",
"🎯 Acertaste",
"🎯 İsabet"
],
"طرد؟": [
"Kick?",
"Exclure ?",
"¿Expulsar?",
"Atılsın mı?"
],
"أخرجك صاحب الغرفة": [
"The host removed you",
"L'hôte t'a exclu",
"El anfitrión te expulsó",
"Oda sahibi seni çıkardı"
],
"الصفحة الرئيسية": [
"Home",
"Accueil",
"Inicio",
"Ana sayfa"
],
"هل تريد الخروج من اللعبة؟": [
"Leave the game?",
"Quitter le jeu ?",
"¿Salir del juego?",
"Oyundan çıkılsın mı?"
],
"ستخسر تقدمك في هذه اللعبة": [
"You will lose your progress",
"Tu perdras ta progression",
"Perderás tu progreso",
"İlerlemen kaybolacak"
],
"لا، أكمل اللعب": [
"No, keep playing",
"Non, continuer",
"No, seguir jugando",
"Hayır, devam et"
],
"نعم، اخرج": [
"Yes, leave",
"Oui, quitter",
"Sí, salir",
"Evet, çık"
],
"أنت صاحب الغرفة، وإذا خرجت تنتهي للجميع": [
"You're the host. If you leave, it ends for everyone",
"Tu es l'hôte. Si tu quittes, c'est fini pour tous",
"Eres el anfitrión. Si sales, termina para todos",
"Oda sahibisin. Çıkarsan herkes için biter"
],
"ستخرج من الغرفة، ويمكنك العودة بنفس الرابط": [
"You can come back with the same link",
"Tu peux revenir avec le même lien",
"Puedes volver con el mismo enlace",
"Aynı bağlantıyla dönebilirsin"
],
"🎙️ تكلّم": [
"🎙️ Talk",
"🎙️ Parler",
"🎙️ Hablar",
"🎙️ Konuş"
],
"🎙️ أغلق": [
"🎙️ Mute",
"🎙️ Couper",
"🎙️ Apagar",
"🎙️ Kapat"
],
"اضغط على الشاشة لتسمع أصحابك": [
"Tap the screen to hear your friends",
"Touche l'écran pour entendre tes amis",
"Toca la pantalla para oír a tus amigos",
"Arkadaşlarını duymak için ekrana dokun"
],
"أغلقت المايك": [
"Mic is off",
"Micro coupé",
"Micro apagado",
"Mikrofon kapalı"
],
"المتصفح لا يسمح بالمايك. افتح الرابط من كروم أو سفاري": [
"This browser can't use the mic. Open the link in Chrome or Safari",
"Ce navigateur bloque le micro. Ouvre le lien dans Chrome ou Safari",
"Este navegador no permite el micro. Abre el enlace en Chrome o Safari",
"Bu tarayıcı mikrofonu desteklemiyor. Bağlantıyı Chrome veya Safari'de aç"
],
"المايك مفتوح، أصحابك يسمعونك": [
"Mic is on, your friends can hear you",
"Micro activé, tes amis t'entendent",
"Micro encendido, tus amigos te oyen",
"Mikrofon açık, arkadaşların seni duyuyor"
],
"اسمح للموقع باستخدام المايك ثم جرّب مرة أخرى": [
"Allow the mic, then try again",
"Autorise le micro, puis réessaie",
"Permite el micro e inténtalo otra vez",
"Mikrofona izin ver, sonra tekrar dene"
],
"لم نجد مايكاً يعمل على هذا الجهاز": [
"No working mic found",
"Aucun micro trouvé",
"No se encontró micro",
"Çalışan mikrofon bulunamadı"
],
"شغّل الصوت": [
"Sound on",
"Activer le son",
"Activar sonido",
"Sesi aç"
],
"اكتم الصوت": [
"Mute",
"Couper le son",
"Silenciar",
"Sesi kapat"
],
"مسدس": [
"Blaster",
"Blaster",
"Bláster",
"Tabanca"
],
"متوازن": [
"Balanced",
"Équilibré",
"Equilibrado",
"Dengeli"
],
"رشاش": [
"Rapid",
"Rafale",
"Ráfaga",
"Seri"
],
"سريع": [
"Fast",
"Rapide",
"Rápido",
"Hızlı"
],
"قنّاص": [
"Sniper",
"Sniper",
"Francotirador",
"Keskin nişancı"
],
"بعيد وقوي": [
"Far and strong",
"Loin et fort",
"Lejos y fuerte",
"Uzak ve güçlü"
],
"مسدس ⟳": [
"Blaster ⟳",
"Blaster ⟳",
"Bláster ⟳",
"Tabanca ⟳"
],
"رشاش ⟳": [
"Rapid ⟳",
"Rafale ⟳",
"Ráfaga ⟳",
"Seri ⟳"
],
"قنّاص ⟳": [
"Sniper ⟳",
"Sniper ⟳",
"Francotirador ⟳",
"Keskin nişancı ⟳"
],
"المتصفح لا يسمح بالكاميرا. افتح الرابط من كروم أو سفاري": [
"This browser can't use the camera. Open the link in Chrome or Safari",
"Ce navigateur bloque la caméra. Ouvre le lien dans Chrome ou Safari",
"Este navegador no permite la cámara. Abre el enlace en Chrome o Safari",
"Bu tarayıcı kamerayı desteklemiyor. Bağlantıyı Chrome veya Safari'de aç"
],
"اسمح للموقع باستخدام الكاميرا ثم جرّب مرة أخرى": [
"Allow the camera, then try again",
"Autorise la caméra, puis réessaie",
"Permite la cámara e inténtalo otra vez",
"Kameraya izin ver, sonra tekrar dene"
],
"لم نجد كاميرا تعمل على هذا الجهاز": [
"No working camera found",
"Aucune caméra trouvée",
"No se encontró cámara",
"Çalışan kamera bulunamadı"
],
"تعذر تجهيز الكاميرا الذكية، تأكد من الإنترنت": [
"Couldn't load the smart camera. Check your internet",
"Échec de la caméra intelligente. Vérifie ta connexion",
"No se pudo cargar la cámara inteligente. Revisa tu internet",
"Akıllı kamera yüklenemedi. İnternetini kontrol et"
],
"هاتفك مسدس ليزر. صوّب الكاميرا على صاحبك واضغط «طاخ!».": [
"Your phone is a laser blaster. Aim the camera at your friend and tap Fire!",
"Ton téléphone est un blaster laser. Vise ton ami et touche Feu !",
"Tu móvil es un bláster láser. Apunta a tu amigo y toca ¡Fuego!",
"Telefonun bir lazer tabancası. Arkadaşına nişan al ve Ateş!'e dokun."
],
"الحيطان والكنب درع حقيقي: إذا لم تره الكاميرا، لن يُصاب.": [
"Walls and sofas are real cover: if the camera can't see them, they can't be hit.",
"Murs et canapés protègent : invisible pour la caméra, intouchable.",
"Paredes y sofás protegen: si la cámara no lo ve, no hay impacto.",
"Duvarlar ve koltuklar gerçek siperdir: kamera görmezse vuramazsın."
],
"اختبئ قليلاً وترجع صحتك.": [
"Hide for a while and your health comes back.",
"Cache-toi un peu et ta santé revient.",
"Escóndete un poco y recuperas salud.",
"Biraz saklan, canın yenilenir."
],
"أنشئ معركة مع أصحابك": [
"Start a battle with friends",
"Créer un combat entre amis",
"Crear batalla con amigos",
"Arkadaşlarla savaş kur"
],
"تدرّب وحدك ضد الدرونز": [
"Train solo against drones",
"S'entraîner contre des drones",
"Entrena solo contra drones",
"Dronlara karşı tek başına antrenman"
],
"⚠️ العبوا في مكان مفتوح وآمن، بعيداً عن الدرج والشارع والزجاج، ولا تركض وعينك على الشاشة. صورة الكاميرا تبقى في هاتفك ولا تُرسل لأحد.": [
"⚠️ Play in an open, safe place, away from stairs, streets and glass. Don't run while looking at the screen. The camera image stays on your phone and is never sent.",
"⚠️ Jouez dans un lieu dégagé et sûr, loin des escaliers, de la rue et des vitres. Ne cours pas les yeux sur l'écran. L'image reste sur ton téléphone et n'est jamais envoyée.",
"⚠️ Jueguen en un lugar abierto y seguro, lejos de escaleras, calles y cristales. No corras mirando la pantalla. La imagen se queda en tu móvil y nunca se envía.",
"⚠️ Merdiven, sokak ve camlardan uzak, açık ve güvenli bir yerde oynayın. Ekrana bakarak koşma. Kamera görüntüsü telefonunda kalır, kimseye gönderilmez."
],
"اسمح بالكاميرا لتلعب...": [
"Allow the camera to play...",
"Autorise la caméra pour jouer...",
"Permite la cámara para jugar...",
"Oynamak için kameraya izin ver..."
],
"تحتاج إلى لاعبَين على الأقل": [
"You need at least two players",
"Il faut au moins deux joueurs",
"Se necesitan al menos dos jugadores",
"En az iki oyuncu gerekli"
],
"لم نجد المعركة، تأكد أن صاحبها ما زال فاتحاً الصفحة": [
"Battle not found. Make sure the host still has the page open",
"Combat introuvable. L'hôte doit garder la page ouverte",
"Batalla no encontrada. El anfitrión debe tener la página abierta",
"Savaş bulunamadı. Kuranın sayfası açık olmalı"
],
"المعركة ممتلئة، الحد 12 لاعباً": [
"The battle is full (12 players max)",
"Combat complet (12 joueurs max)",
"Batalla llena (máx. 12 jugadores)",
"Savaş dolu (en çok 12 oyuncu)"
],
"دع صاحبك يمسح قميصك": [
"Let a friend scan your shirt",
"Laisse un ami scanner ton haut",
"Deja que un amigo escanee tu camiseta",
"Arkadaşın tişörtünü taratsın"
],
"ينقص لون القميص": [
"Shirt color missing",
"Couleur du haut manquante",
"Falta el color de camiseta",
"Tişört rengi eksik"
],
"جاهز ✓": [
"Ready ✓",
"Prêt ✓",
"Listo ✓",
"Hazır ✓"
],
"أعد المسح": [
"Rescan",
"Rescanner",
"Escanear de nuevo",
"Tekrar tara"
],
"امسح قميصه": [
"Scan shirt",
"Scanner le haut",
"Escanear camiseta",
"Tişörtü tara"
],
"كود المعركة": [
"Battle code",
"Code du combat",
"Código de batalla",
"Savaş kodu"
],
"مدة المعركة": [
"Battle length",
"Durée du combat",
"Duración",
"Savaş süresi"
],
"ابدأ المعركة": [
"Start battle",
"Lancer le combat",
"Empezar batalla",
"Savaşı başlat"
],
"لاعبان: العبوا مباشرة. 3 إلى 12 لاعباً: كل واحد يلبس لوناً مختلفاً، ثم امسحوا قمصان بعض من القائمة.": [
"2 players: just play. 3 to 12 players: wear different colors, then scan each other's shirts from the list.",
"2 joueurs : jouez directement. 3 à 12 : portez des couleurs différentes et scannez-vous depuis la liste.",
"2 jugadores: a jugar. De 3 a 12: vistan colores distintos y escaneen las camisetas desde la lista.",
"2 oyuncu: hemen oynayın. 3-12 oyuncu: farklı renk giyin, sonra listeden birbirinizin tişörtünü tarayın."
],
"تعادل!": [
"Draw!",
"Égalité !",
"¡Empate!",
"Berabere!"
],
"معركة ثانية": [
"Another battle",
"Nouveau combat",
"Otra batalla",
"Yeni savaş"
],
"رجوع للغرفة": [
"Back to room",
"Retour à la salle",
"Volver a la sala",
"Odaya dön"
],
"صاحب الغرفة يستطيع بدء معركة ثانية": [
"The host can start another battle",
"L'hôte peut relancer un combat",
"El anfitrión puede empezar otra",
"Oda sahibi yeni savaş başlatabilir"
],
"تحدَّ أصحابك": [
"Challenge your friends",
"Défie tes amis",
"Reta a tus amigos",
"Arkadaşlarına meydan oku"
],
"ابدأ! 🔥": [
"Go! 🔥",
"C'est parti ! 🔥",
"¡Ya! 🔥",
"Başla! 🔥"
],
"طيّرته! 💥": [
"Got 'em! 💥",
"Touché ! 💥",
"¡Eliminado! 💥",
"Hakladın! 💥"
],
"تعبئة": [
"Reload",
"Recharger",
"Recargar",
"Doldur"
],
"تعبئة...": [
"Reloading...",
"Recharge...",
"Recargando...",
"Dolduruluyor..."
],
"طاخ!": [
"Fire!",
"Feu !",
"¡Fuego!",
"Ateş!"
],
"طحت! اختبئ": [
"You're down! Hide",
"À terre ! Cache-toi",
"¡Caíste! Escóndete",
"Vuruldun! Saklan"
],
"رجعت!": [
"You're back!",
"De retour !",
"¡Volviste!",
"Döndün!"
],
"محمي 3 ثوانٍ": [
"Protected for 3 seconds",
"Protégé 3 secondes",
"Protegido 3 segundos",
"3 saniye korumalısın"
],
"استعد": [
"Get ready",
"Prépare-toi",
"Prepárate",
"Hazırlan"
],
"استعد!": [
"Get ready!",
"Prépare-toi !",
"¡Prepárate!",
"Hazırlan!"
],
"انتشروا واختبئوا!": [
"Spread out and hide!",
"Dispersez-vous et cachez-vous !",
"¡Sepárense y escóndanse!",
"Dağılın ve saklanın!"
],
"انتظر حتى تجهز الكاميرا الذكية": [
"Wait for the smart camera to load",
"Attends que la caméra soit prête",
"Espera a que cargue la cámara",
"Akıllı kameranın hazır olmasını bekle"
],
"قف على بعد مترين، واضغط عندما تحمرّ العلامة": [
"Stand 2 meters away and tap when the mark turns red",
"À 2 mètres, touche quand la mire devient rouge",
"A 2 metros, toca cuando la mira se ponga roja",
"2 metre uzakta dur, işaret kızarınca dokun"
],
"التقط": [
"Capture",
"Capturer",
"Capturar",
"Yakala"
],
"لم نره جيداً": [
"Couldn't see them well",
"Pas assez visible",
"No se ve bien",
"İyi görünmüyor"
],
"قرّب قليلاً وصوّب على القميص": [
"Move closer and aim at the shirt",
"Approche-toi et vise le haut",
"Acércate y apunta a la camiseta",
"Yaklaş ve tişörte nişan al"
],
"لفّ حولك وصوّب": [
"Turn around and aim",
"Tourne-toi et vise",
"Gira y apunta",
"Etrafında dön ve nişan al"
],
"لفّ حولك، أو اسحب الشاشة لتصوّب": [
"Turn around, or drag to aim",
"Tourne-toi ou glisse pour viser",
"Gira o arrastra para apuntar",
"Dön ya da sürükleyerek nişan al"
],
"صدّيت الطلقة! 🛡️": [
"Shot blocked! 🛡️",
"Tir bloqué ! 🛡️",
"¡Disparo bloqueado! 🛡️",
"Atışı engelledin! 🛡️"
],
"أسقطت": [
"You shot down",
"Tu as abattu",
"Derribaste",
"Düşürdüğün"
],
"مرة ثانية": [
"Again",
"Encore",
"Otra vez",
"Tekrar"
],
"العب مع أصحابك": [
"Play with friends",
"Jouer entre amis",
"Jugar con amigos",
"Arkadaşlarla oyna"
],
"رأس!": [
"Head!",
"Tête !",
"¡Cabeza!",
"Kafa!"
],
"لعبت «طاخ طيخ»، هاتفك يصير مسدس ليزر. تتحداني؟": [
"I played Laser Tag: your phone becomes a blaster. Up for it?",
"J'ai joué à Laser Tag : ton téléphone devient un blaster. Tu relèves le défi ?",
"Jugué a Laser Tag: tu móvil se vuelve un bláster. ¿Te atreves?",
"Laser Tag oynadım: telefonun lazer tabancası oluyor. Var mısın?"
],
"الأسئلة والكلمات بالإنجليزية حالياً": [
"Questions are in English for now",
"Questions en anglais pour l’instant",
"Preguntas en inglés por ahora",
"Sorular şimdilik İngilizce"
],
"لو خيّروك...": [
"Would you rather...",
"Tu préfères...",
"¿Qué prefieres...",
"Hangisini seçersin..."
],
"أنت": [
"You",
"Toi",
"Tú",
"Sen"
],
"طرد": [
"Remove player",
"Exclure",
"Expulsar",
"Çıkar"
],
"تأكيد الطرد": [
"Confirm removal",
"Confirmer",
"Confirmar",
"Onayla"
],
"خليط": [
"Mix",
"Mélange",
"Mezcla",
"Karışık"
],
"أكلات": [
"Food",
"Plats",
"Comidas",
"Yemekler"
],
"حيوانات": [
"Animals",
"Animaux",
"Animales",
"Hayvanlar"
],
"أماكن": [
"Places",
"Lieux",
"Lugares",
"Yerler"
],
"مهن": [
"Jobs",
"Métiers",
"Profesiones",
"Meslekler"
],
"أشياء في البيت": [
"Things at home",
"À la maison",
"Cosas de casa",
"Ev eşyaları"
],
"رياضة وألعاب": [
"Sports & games",
"Sports et jeux",
"Deportes y juegos",
"Spor ve oyunlar"
],
"بلدان": [
"Countries",
"Pays",
"Países",
"Ülkeler"
],
"مواصلات": [
"Transport",
"Transports",
"Transporte",
"Ulaşım"
],
"مدن العالم": [
"World cities",
"Villes du monde",
"Ciudades del mundo",
"Dünya şehirleri"
],
"نجوم كرة القدم": [
"Football stars",
"Stars du foot",
"Estrellas del fútbol",
"Futbol yıldızları"
],
"أفلام مشهورة": [
"Famous movies",
"Films célèbres",
"Películas famosas",
"Ünlü filmler"
],
"شركات وماركات": [
"Brands",
"Marques",
"Marcas",
"Markalar"
],
"عواصم": [
"Capitals",
"Capitales",
"Capitales",
"Başkentler"
],
"ألعاب مع أصحابك": [
"Games with friends",
"Jeux entre amis",
"Juegos con amigos",
"Arkadaşlarla oyunlar"
],
"هيصة": [
"Haysa",
"Haysa",
"Haysa",
"Haysa"
],
"دفشة السدر": [
"Tray Shove",
"Le grand plateau",
"La gran bandeja",
"Büyük Tepsi"
],
"إنتو على سدر المنسف! ادفش الكل برّا، وانتبه، السدر بيصغر.": [
"You're on a giant mansaf tray! Shove everyone off. It keeps shrinking.",
"Vous êtes sur un plateau de mansaf ! Pousse tout le monde, il rétrécit.",
"¡Están en una bandeja de mansaf! Empuja a todos, se encoge.",
"Dev bir mansaf tepsisindesiniz! Herkesi it, tepsi küçülüyor."
],
"امشِ على البلاط ليصير بلونك. الأكثر بلاطاً يفوز.": [
"Walk on tiles to paint them. Most tiles wins.",
"Marche sur les dalles pour les peindre. Le plus de dalles gagne.",
"Pisa las baldosas para pintarlas. Gana quien tenga más.",
"Karoların üzerinde yürü ve boya. En çok karo kazanır."
],
"لوّن أرضك": [
"Paint Your Ground",
"Peins ton sol",
"Pinta tu suelo",
"Zeminini Boya"
],
"البلاط الطاير": [
"Falling Tiles",
"Dalles volantes",
"Baldosas voladoras",
"Uçan Karolar"
],
"كل بلاطة تدوس عليها بتطير. لا توقف مكانك!": [
"Every tile you step on falls. Don't stand still!",
"Chaque dalle foulée tombe. Ne t'arrête pas !",
"Cada baldosa que pisas cae. ¡No te pares!",
"Bastığın her karo düşer. Durma!"
],
"نُط السيخ": [
"Skewer Jump",
"Saute la broche",
"Salta la brocheta",
"Şişten Atla"
],
"السيخ بيلف وبيسرّع. نُط فوقه قبل ما يوصلك!": [
"The skewer spins faster and faster. Jump over it!",
"La broche tourne de plus en plus vite. Saute !",
"La brocheta gira cada vez más rápido. ¡Salta!",
"Şiş gittikçe hızlanır. Üzerinden atla!"
],
"سباق الحارة": [
"Alley Race",
"Course du quartier",
"Carrera del barrio",
"Mahalle Yarışı"
],
"اركض للأمام! نُط عن الفراغات والحواجز، واهرب من عربات البطيخ.": [
"Run forward! Jump gaps and barriers, dodge the watermelon carts.",
"Cours ! Saute les trous et barrières, évite les charrettes de pastèques.",
"¡Corre! Salta huecos y vallas, esquiva los carros de sandías.",
"İleri koş! Boşluklardan ve engellerden atla, karpuz arabalarından kaç."
],
"كرة المرمى الهارب": [
"Runaway Goal",
"But fuyant",
"Portería fugitiva",
"Kaçan Kale"
],
"فريقان، والمرمى بيتحرك! ادفش الكرة لمرمى الخصم.": [
"Two teams and moving goals! Push the ball into the other goal.",
"Deux équipes, des buts mobiles ! Pousse la balle dans le but adverse.",
"¡Dos equipos y porterías móviles! Mete el balón en la rival.",
"İki takım, hareketli kaleler! Topu rakip kaleye it."
],
"القنبلة": [
"The Bomb",
"La bombe",
"La bomba",
"Bomba"
],
"معك القنبلة؟ المس غيرك بسرعة. مش معك؟ اهرب!": [
"Got the bomb? Touch someone fast. Don't have it? Run!",
"Tu as la bombe ? Touche quelqu'un. Sinon, fuis !",
"¿Tienes la bomba? Toca a alguien. ¿No? ¡Corre!",
"Bomba sende mi? Birine dokun. Değilse kaç!"
],
"ذهب السوق": [
"Souk Gold",
"L'or du souk",
"Oro del zoco",
"Çarşı Altını"
],
"لمّ أكثر ذهب قبل ما يخلص الوقت. الكبيرة بثلاثة!": [
"Grab the most gold in time. Big coins count triple!",
"Ramasse le plus d'or. Les grosses pièces valent trois !",
"Recoge más oro. ¡Las grandes valen tres!",
"En çok altını topla. Büyükler üç sayılır!"
],
"مدفع رمضان": [
"Ramadan Cannon",
"Canon du ramadan",
"Cañón de Ramadán",
"Ramazan Topu"
],
"المدفع بيصوّب عليك! اهرب من الكرات ولا توقع.": [
"The cannon is aiming at you! Dodge and don't fall off.",
"Le canon te vise ! Esquive et ne tombe pas.",
"¡El cañón te apunta! Esquiva y no caigas.",
"Top sana nişan alıyor! Kaç ve düşme."
],
"مطر البطيخ": [
"Watermelon Rain",
"Pluie de pastèques",
"Lluvia de sandías",
"Karpuz Yağmuru"
],
"شفت ظل على الأرض؟ ابعد، بطيخة نازلة!": [
"See a shadow? Move, a watermelon is falling!",
"Une ombre ? Bouge, une pastèque tombe !",
"¿Ves una sombra? ¡Muévete, cae una sandía!",
"Gölge mi gördün? Kaç, karpuz düşüyor!"
],
"صنم": [
"Statues",
"Statues",
"Estatuas",
"Heykel"
],
"اركض وهو مدير ظهره. لما يلتفت، جمّد مكانك!": [
"Run while his back is turned. Freeze when he looks!",
"Cours quand il a le dos tourné. Fige-toi quand il regarde !",
"Corre cuando no mira. ¡Quieto cuando se gire!",
"Arkası dönükken koş. Bakınca don!"
],
"ملك السجادة": [
"Carpet King",
"Roi du tapis",
"Rey de la alfombra",
"Halının Kralı"
],
"خليك على السجادة أطول وقت، وادفش الباقين عنها.": [
"Stay on the carpet the longest and push others off.",
"Reste sur le tapis le plus longtemps, pousse les autres.",
"Quédate en la alfombra y empuja a los demás.",
"Halıda en uzun sen kal, diğerlerini it."
],
"نُط": [
"Jump",
"Saute",
"Salta",
"Zıpla"
],
"ادفش": [
"Push",
"Pousse",
"Empuja",
"İt"
],
"يلا!": [
"Go!",
"Allez !",
"¡Vamos!",
"Haydi!"
],
"جمّد!": [
"Freeze!",
"Stop !",
"¡Quieto!",
"Don!"
],
"اركض!": [
"Run!",
"Cours !",
"¡Corre!",
"Koş!"
],
"هدف!": [
"Goal!",
"But !",
"¡Gol!",
"Gol!"
],
"طلعت!": [
"You're out!",
"Éliminé !",
"¡Eliminado!",
"Elendin!"
],
"شجّع الباقين": [
"Cheer for the others",
"Encourage les autres",
"Anima a los demás",
"Diğerlerini destekle"
],
"وصلت!": [
"Finished!",
"Arrivé !",
"¡Llegaste!",
"Bitirdin!"
],
"الفائز": [
"Winner",
"Vainqueur",
"Ganador",
"Kazanan"
],
"الفائزون": [
"Winners",
"Vainqueurs",
"Ganadores",
"Kazananlar"
],
"اختر شخصيتك": [
"Choose your character",
"Choisis ton personnage",
"Elige tu personaje",
"Karakterini seç"
],
"33 لعبة، وكل جولة لعبة": [
"33 games, a new one each round",
"33 jeux, un nouveau à chaque manche",
"33 juegos, uno nuevo cada ronda",
"33 oyun, her tur yenisi"
],
"عدد الجولات": [
"Rounds",
"Manches",
"Rondas",
"Tur sayısı"
],
"كمّل العدد بلاعبين كمبيوتر": [
"Fill up with computer players",
"Compléter avec des bots",
"Completar con bots",
"Bilgisayar oyuncularıyla tamamla"
],
"الغرفة ممتلئة، الحد 12 لاعباً": [
"The room is full (12 players max)",
"Salle complète (12 joueurs max)",
"Sala llena (máx. 12 jugadores)",
"Oda dolu (en çok 12 oyuncu)"
],
"تعذر تحميل اللعبة، تأكد من الإنترنت": [
"Couldn't load the game. Check your internet",
"Échec du chargement. Vérifie ta connexion",
"No se pudo cargar. Revisa tu internet",
"Oyun yüklenemedi. İnternetini kontrol et"
],
"جهازك لا يدعم الرسم ثلاثي الأبعاد، جرّب كروم أو سفاري": [
"This device can't show 3D. Try Chrome or Safari",
"Pas de 3D sur cet appareil. Essaie Chrome ou Safari",
"Este dispositivo no admite 3D. Prueba Chrome o Safari",
"Bu cihaz 3D göstermiyor. Chrome veya Safari dene"
],
"لعبت «هيصة»، 33 لعبة مجنونة مع الشلة. تتحداني؟": [
"I played Haysa: 32 wild party games. Up for it?",
"J'ai joué à Haysa : 32 jeux déjantés. Tu me défies ?",
"Jugué a Haysa: 32 juegos locos. ¿Te atreves?",
"Haysa oynadım: 32 çılgın oyun. Var mısın?"
],
"أبو محمود": [
"Abu Mahmoud",
"Abou Mahmoud",
"Abu Mahmud",
"Ebu Mahmud"
],
"أبو فهد": [
"Abu Fahad",
"Abou Fahd",
"Abu Fahd",
"Ebu Fahd"
],
"سلمى": [
"Salma",
"Salma",
"Salma",
"Selma"
],
"سيف": ["Saif", "Saïf", "Saif", "Seyf"],
"بدر": ["Badr", "Badr", "Badr", "Bedir"],
"فهد": ["Fahd", "Fahd", "Fahd", "Fahd"],
"حسن": ["Hassan", "Hassan", "Hasan", "Hasan"],
"جدو سليم": [
"Grandpa Salim",
"Papi Salim",
"Abuelo Salim",
"Selim Dede"
],
"ليلى": [
"Layla",
"Leïla",
"Laila",
"Leyla"
],
"عم صابر": [
"Uncle Saber",
"Oncle Saber",
"Tío Sáber",
"Sabir Amca"
],
"نور": [
"Noor",
"Nour",
"Nur",
"Nur"
],
"زيد": [
"Zaid",
"Zayd",
"Zaid",
"Zeyd"
],
"العب الآن 👊": ["Play now 👊", "Jouer 👊", "Jugar ya 👊", "Hemen oyna 👊"],
"إنت ضد البوتات، بدون إنترنت": ["You vs bots, no internet needed", "Toi contre les bots, sans Internet", "Tú contra bots, sin internet", "Botlara karşı, internetsiz"],
"ادخل الغرفة": ["Enter room", "Entrer", "Entrar", "Odaya gir"],
"أنشئ غرفة لأصحابك": ["Create a room for friends", "Créer une salle entre amis", "Crear sala para amigos", "Arkadaşların için oda kur"],
"العب مع ناس عشوائيين 🌐": ["Play with random people 🌐", "Jouer avec des inconnus 🌐", "Jugar con gente al azar 🌐", "Rastgele kişilerle oyna 🌐"],
"كيف بتنلعب": ["How to play", "Comment jouer", "Cómo se juega", "Nasıl oynanır"],
"ارمي خصومك برا الساحة. آخر واحد بيضل بيربح الجولة.": ["Throw rivals off the arena. Last one standing wins the round.", "Jette tes rivaux hors de l'arène. Le dernier debout gagne la manche.", "Lanza a tus rivales fuera. El último en pie gana la ronda.", "Rakiplerini arenadan at. Son kalan turu kazanır."],
"👊 لكمة و🦵 ركلة. كل ضربة بتدوّخ، وبعد كم ضربة بيغمى عليه.": ["👊 punch and 🦵 kick. Every hit dizzies, and a few knock you out.", "👊 poing et 🦵 pied. Chaque coup étourdit, et quelques-uns assomment.", "👊 puño y 🦵 patada. Cada golpe marea y varios te noquean.", "👊 yumruk ve 🦵 tekme. Her darbe sersemletir, birkaçı bayıltır."],
"✋ اضغط مطوّلاً لتمسك وترفع، وبعدها 👊 لترمي. وإذا حدا مسكك، اضغط بسرعة لتفلت.": ["Hold ✋ to grab and lift, then 👊 to throw. If grabbed, tap fast to break free.", "Maintiens ✋ pour saisir et soulever, puis 👊 pour lancer. Si on t'attrape, tape vite.", "Mantén ✋ para agarrar y levantar, luego 👊 para lanzar. Si te agarran, pulsa rápido.", "Tutup kaldırmak için ✋ basılı tut, atmak için 👊. Yakalanırsan hızlıca dokun."],
"قرّب من مضرب أو قنبلة أو سمكة واضغط ✋ لتاخذها.": ["Walk up to a bat, bomb or fish and press ✋ to take it.", "Approche d'une batte, bombe ou poisson et appuie sur ✋.", "Acércate a un bate, bomba o pez y pulsa ✋.", "Sopa, bomba veya balığa yaklaş ve ✋ bas."],
"وقعت؟ حيوانك بيتشبث بالحافة لحاله، فانط ⬆️ لترجع.": ["Falling? You cling to the edge by yourself, so jump ⬆️ to climb back.", "Tu tombes ? Tu t'accroches seul au bord, saute ⬆️ pour remonter.", "¿Te caes? Te agarras solo al borde, salta ⬆️ para subir.", "Düşüyor musun? Kenara tutunursun, çıkmak için ⬆️ zıpla."],
"الجودة": ["Graphics", "Qualité", "Calidad", "Kalite"],
"متوسطة": ["Medium", "Moyenne", "Media", "Orta"],
"الحيوان": ["Animal", "Animal", "Animal", "Hayvan"],
"اللون": ["Color", "Couleur", "Color", "Renk"],
"القبعة": ["Hat", "Chapeau", "Gorro", "Şapka"],
"الزي": ["Outfit", "Tenue", "Traje", "Kıyafet"],
"انضم إلهم": ["Join them", "Les rejoindre", "Unirse", "Katıl"],
"الخريطة": ["Map", "Carte", "Mapa", "Harita"],
"النظام": ["Mode", "Mode", "Modo", "Mod"],
"الفوز بعد": ["First to", "Victoire à", "Gana con", "Kazanma"],
"الأرواح": ["Lives", "Vies", "Vidas", "Can"],
"أكمل بالبوتات لحد": ["Fill with bots up to", "Compléter avec des bots jusqu'à", "Rellenar con bots hasta", "Botlarla tamamla"],
"ذكاء البوتات": ["Bot skill", "Niveau des bots", "Nivel de bots", "Bot seviyesi"],
"ابدأ الهوشة 👊": ["Start the brawl 👊", "Lancer la bagarre 👊", "Empezar la pelea 👊", "Kavgayı başlat 👊"],
"نسخ الرابط": ["Copy link", "Copier le lien", "Copiar enlace", "Linki kopyala"],
"الغرفة ممتلئة، الحد 10 لاعبين": ["Room is full, 10 players max", "Salle pleine, 10 joueurs max", "Sala llena, máximo 10", "Oda dolu, en fazla 10 oyuncu"],
"هوشة!": ["FIGHT!", "BASTON !", "¡A PELEAR!", "KAVGA!"],
"هوشة": ["Animal Brawl", "Bagarre", "Pelea animal", "Hayvan Kavgası"],
"بتلعب من الجولة الجاي 👀": ["You play from the next round 👀", "Tu joues à la prochaine manche 👀", "Juegas desde la próxima ronda 👀", "Sonraki turda oynarsın 👀"],
"ربحت الجولة! 🏆": ["You won the round! 🏆", "Manche gagnée ! 🏆", "¡Ganaste la ronda! 🏆", "Turu kazandın! 🏆"],
"ربح الجولة": ["won the round", "gagne la manche", "ganó la ronda", "turu kazandı"],
"ولا حدا! 💥": ["Nobody! 💥", "Personne ! 💥", "¡Nadie! 💥", "Kimse! 💥"],
"الفريق الأزرق": ["Blue team", "Équipe bleue", "Equipo azul", "Mavi takım"],
"الفريق الأحمر": ["Red team", "Équipe rouge", "Equipo rojo", "Kırmızı takım"],
"بطل الهوشة": ["Brawl champion", "Champion de la bagarre", "Campeón de la pelea", "Kavga şampiyonu"],
"هوشة ثانية 👊": ["Fight again 👊", "Encore une 👊", "Otra pelea 👊", "Bir daha 👊"],
"غيّر شخصيتك": ["Change character", "Changer de perso", "Cambiar personaje", "Karakter değiştir"],
"إذا خرجت ستُغلق الغرفة عند الجميع": ["If you leave, the room closes for everyone", "Si tu pars, la salle ferme pour tous", "Si sales, la sala se cierra para todos", "Çıkarsan oda herkese kapanır"],
"افلت!": ["Break free!", "Libère-toi !", "¡Suéltate!", "Kurtul!"],
"اضغط بسرعة لتفلت!": ["Tap fast to break free!", "Tape vite pour te libérer !", "¡Pulsa rápido para soltarte!", "Kurtulmak için hızlı dokun!"],
"بلشت الفوضى! 💣": ["Chaos time! 💣", "C'est le chaos ! 💣", "¡Empieza el caos! 💣", "Kaos başladı! 💣"],
"السفينة الطايرة": ["Flying ship", "Navire volant", "Barco volador", "Uçan gemi"],
"المصنع": ["Factory", "Usine", "Fábrica", "Fabrika"],
"ساحة الجليد": ["Ice arena", "Arène de glace", "Arena de hielo", "Buz arenası"],
"مدينة الألعاب": ["Fun park", "Parc d'attractions", "Parque de atracciones", "Lunapark"],
"القطار": ["Train", "Train", "Tren", "Tren"],
"الجزر العايمة": ["Floating isles", "Îles flottantes", "Islas flotantes", "Uçan adalar"],
"ساحة العقبات": ["Obstacle arena", "Arène d'obstacles", "Arena de obstáculos", "Engel arenası"],
"قط": ["Cat", "Chat", "Gato", "Kedi"],
"كلب": ["Dog", "Chien", "Perro", "Köpek"],
"دب": ["Bear", "Ours", "Oso", "Ayı"],
"بطريق": ["Penguin", "Pingouin", "Pingüino", "Penguen"],
"أرنب": ["Bunny", "Lapin", "Conejo", "Tavşan"],
"ديناصور": ["Dino", "Dino", "Dino", "Dinozor"],
"باندا": ["Panda", "Panda", "Panda", "Panda"],
"ثعلب": ["Fox", "Renard", "Zorro", "Tilki"],
"ضفدع": ["Frog", "Grenouille", "Rana", "Kurbağa"],
"جمل": ["Camel", "Chameau", "Camello", "Deve"],
"طاقية": ["Cap", "Casquette", "Gorra", "Kep"],
"حفلة": ["Party", "Fête", "Fiesta", "Parti"],
"وردة": ["Flower", "Fleur", "Flor", "Çiçek"],
"شيف": ["Chef", "Chef", "Chef", "Şef"],
"شماغ": ["Shemagh", "Chemagh", "Shemagh", "Puşi"],
"كاوبوي": ["Cowboy", "Cow-boy", "Vaquero", "Kovboy"],
"قرصان": ["Pirate", "Pirate", "Pirata", "Korsan"],
"خوذة": ["Helmet", "Casque", "Casco", "Kask"],
"ساحر": ["Wizard", "Magicien", "Mago", "Büyücü"],
"تاج": ["Crown", "Couronne", "Corona", "Taç"],
"لفحة": ["Scarf", "Écharpe", "Bufanda", "Atkı"],
"فيونكة": ["Bow tie", "Nœud papillon", "Pajarita", "Papyon"],
"عباءة بطل": ["Hero cape", "Cape de héros", "Capa de héroe", "Pelerin"],
"ميدالية": ["Medal", "Médaille", "Medalla", "Madalya"],
"لكمة": ["Punch", "Coup de poing", "Puñetazo", "Yumruk"],
"ركلة": ["Kick", "Coup de pied", "Patada", "Tekme"],
"نط": ["Jump", "Sauter", "Saltar", "Zıpla"],
"ارمِ عليهم 🎁": ["Throw at them 🎁", "Lance-leur 🎁", "Lánzales 🎁", "Onlara at 🎁"],
"منخفضة": ["Low", "Basse", "Baja", "Düşük"],
"🎲 عشوائية": ["🎲 Random", "🎲 Aléatoire", "🎲 Al azar", "🎲 Rastgele"],
"الكل ضد الكل": ["Free for all", "Chacun pour soi", "Todos contra todos", "Herkes tek"],
"فريقين": ["Two teams", "Deux équipes", "Dos equipos", "İki takım"],
"جولة": ["1 round", "1 manche", "1 ronda", "1 tur"],
"جولتين": ["2 rounds", "2 manches", "2 rondas", "2 tur"],
"3 جولات": ["3 rounds", "3 manches", "3 rondas", "3 tur"],
"5 جولات": ["5 rounds", "5 manches", "5 rondas", "5 tur"],
"سهل": ["Easy", "Facile", "Fácil", "Kolay"],
"وسط": ["Medium", "Moyen", "Medio", "Orta"],
"صعب": ["Hard", "Difficile", "Difícil", "Zor"],
"بوت": ["Bot", "Bot", "Bot", "Bot"],
"مشمش": ["Apricot", "Abricot", "Mango", "Kayısı"],
"فستق": ["Pistachio", "Pistache", "Pistacho", "Fıstık"],
"كوكي": ["Cookie", "Cookie", "Cookie", "Kurabiye"],
"زعتر": ["Thyme", "Thym", "Tomillo", "Kekik"],
"لولو": ["Lulu", "Lulu", "Lulu", "Lulu"],
"سمسم": ["Sesame", "Sésame", "Sésamo", "Susam"],
"بندق": ["Hazel", "Noisette", "Avellana", "Fındık"],
"توتة": ["Berry", "Mûre", "Mora", "Dut"],
"شبشب": ["Flipflop", "Tong", "Chancla", "Terlik"],
"نعنع": ["Mint", "Menthe", "Menta", "Nane"],
"كعكة": ["Muffin", "Brioche", "Bizcocho", "Kek"],
"زيتونة": ["Olive", "Olive", "Oliva", "Zeytin"],
"لودو": ["Ludo", "Ludo", "Ludo", "Ludo"],
"ارمِ، اهرب، ورجّعهم للبداية": ["Roll, run, send them home", "Lance, cours, renvoie-les", "Tira, corre y mándalos a casa", "At, kaç, onları geri yolla"],
"ارمِ النرد ومشّي قطعك حتى توصل للنص.": ["Roll the die and move your pieces to the center.", "Lance le dé et amène tes pions au centre.", "Tira el dado y lleva tus fichas al centro.", "Zarı at, taşlarını ortaya götür."],
"الستة تطلّع قطعة من البيت، وتعطيك رمية ثانية.": ["A six brings a piece out and gives you another roll.", "Un six sort un pion et te fait rejouer.", "Un seis saca una ficha y te da otra tirada.", "Altı, taş çıkarır ve bir zar daha verir."],
"وقفت على قطعة غيرك؟ ترجع للبداية وترمي مرة ثانية. مربعات النجمة أمان.": ["Land on a rival and it goes home, then you roll again. Star squares are safe.", "Tombe sur un rival : il rentre et tu rejoues. Les étoiles protègent.", "Cae sobre un rival: vuelve a casa y tiras otra vez. Las estrellas son seguras.", "Rakibin üstüne gelirsen evine döner, tekrar atarsın. Yıldızlar güvenli."],
"أكثر من 4 لاعبين؟ تتوزعوا على الألوان وتلعبوا بالتناوب.": ["More than 4 players? Share colors and take turns.", "Plus de 4 joueurs ? Partagez les couleurs à tour de rôle.", "¿Más de 4? Compartan colores por turnos.", "4'ten fazla oyuncu mu? Renkleri paylaşıp sırayla oynayın."],
"عدد القطع": ["Pieces", "Pions", "Fichas", "Taş sayısı"],
"وقت الدور": ["Turn time", "Temps par tour", "Tiempo por turno", "Tur süresi"],
"ارمِ النرد": ["Roll the die", "Lance le dé", "Tira el dado", "Zarı at"],
"ستة! ارمِ مرة ثانية 🎉": ["Six! Roll again 🎉", "Six ! Rejoue 🎉", "¡Seis! Tira otra vez 🎉", "Altı! Tekrar at 🎉"],
"اضغط النرد 👈": ["Tap the die 👈", "Touche le dé 👈", "Toca el dado 👈", "Zara dokun 👈"],
"اختر القطعة اللي بدك تمشيها": ["Pick a piece to move", "Choisis un pion", "Elige una ficha", "Oynatacağın taşı seç"],
"بيختار قطعة...": ["Choosing a piece...", "Choisit un pion...", "Elige una ficha...", "Taş seçiyor..."],
"3 ستات ورا بعض! راح الدور 😅": ["Three sixes! Turn lost 😅", "Trois six ! Tour perdu 😅", "¡Tres seises! Pierdes el turno 😅", "Üç altı! Sıra gitti 😅"],
"ما في حركة": ["No move", "Aucun coup", "Sin movimiento", "Hamle yok"],
"آخر ورقة": ["Last Card", "Dernière carte", "Última carta", "Son Kart"],
"خلّص ورقك قبل الكل": ["Empty your hand first", "Vide ta main en premier", "Quédate sin cartas primero", "Kartlarını ilk sen bitir"],
"ارمِ ورقة بنفس اللون أو نفس الرقم. ما عندك؟ اسحب.": ["Play the same color or number. Nothing? Draw.", "Joue la même couleur ou le même chiffre. Rien ? Pioche.", "Juega el mismo color o número. ¿Nada? Roba.", "Aynı renk ya da sayıyı at. Yoksa çek."],
"⊘ تخطّي، ⇄ عكس الدور، 🎨 غيّر اللون.": ["⊘ skip, ⇄ reverse, 🎨 change color.", "⊘ passe, ⇄ inverse, 🎨 change la couleur.", "⊘ salta, ⇄ invierte, 🎨 cambia el color.", "⊘ atla, ⇄ yön değiştir, 🎨 renk seç."],
"إجاك +2؟ حط فوقها +2 أو +4 وارمِها على اللي بعدك.": ["Hit by +2? Stack a +2 or +4 and pass it on.", "Un +2 ? Ajoute un +2 ou +4 et passe-le.", "¿Te cayó un +2? Ponle +2 o +4 y pásalo.", "+2 mi geldi? Üstüne +2 veya +4 koy, sonrakine yolla."],
"لما يضل معك ورقة، اكبس «آخر ورقة!» قبل ما يمسكوك وتسحب 2.": ["With one card left, tap Last Card! before they catch you, or draw 2.", "À une carte, touche Dernière carte ! avant qu'on t'attrape, sinon pioche 2.", "Con una carta, toca ¡Última carta! antes de que te pillen, o roba 2.", "Tek kartın kalınca Son Kart!'a bas, yakalanırsan 2 çekersin."],
"عدد الأوراق": ["Cards", "Cartes", "Cartas", "Kart sayısı"],
"عليك": ["On you", "Pour toi", "Te toca", "Sana"],
"راح دوره ⊘": ["is skipped ⊘", "passe son tour ⊘", "pierde el turno ⊘", "atlandı ⊘"],
"انعكس الدور ⇄": ["Direction reversed ⇄", "Sens inversé ⇄", "Sentido invertido ⇄", "Yön değişti ⇄"],
"اختار": ["picked", "choisit", "eligió", "seçti"],
"سحب": ["drew", "pioche", "robó", "çekti"],
"سحب ورقة": ["drew a card", "pioche une carte", "robó una carta", "kart çekti"],
"آخر ورقة! ☝️": ["Last card! ☝️", "Dernière carte ! ☝️", "¡Última carta! ☝️", "Son kart! ☝️"],
"آخر ورقة!": ["Last card!", "Dernière carte !", "¡Última carta!", "Son kart!"],
"مسك": ["caught", "attrape", "pilló a", "yakaladı"],
"مرّر الدور": ["Pass", "Passer", "Pasar", "Pas"],
"اسحب ورقة": ["Draw", "Piocher", "Robar", "Kart çek"],
"اسحبهم": ["Draw them", "Pioche-les", "Róbalas", "Hepsini çek"],
"اختر اللون": ["Pick a color", "Choisis une couleur", "Elige un color", "Renk seç"],
"تركواز": ["Teal", "Turquoise", "Turquesa", "Turkuaz"],
"ذهبي": ["Gold", "Doré", "Dorado", "Altın"],
"بنفسجي": ["Purple", "Violet", "Morado", "Mor"],
"★ أحمر": ["★ Red", "★ Rouge", "★ Rojo", "★ Kırmızı"],
"● تركواز": ["● Teal", "● Turquoise", "● Turquesa", "● Turkuaz"],
"▲ ذهبي": ["▲ Gold", "▲ Doré", "▲ Dorado", "▲ Altın"],
"■ بنفسجي": ["■ Purple", "■ Violet", "■ Morado", "■ Mor"],
"فتحت نفس اللعبة بصفحة ثانية، فكمّلنا هناك": ["You opened the game in another tab, so it continues there", "Jeu ouvert dans un autre onglet, il continue là-bas", "Abriste el juego en otra pestaña, sigue allí", "Oyunu başka sekmede açtın, orada devam ediyor"],
"تخطّي": ["Skip", "Passe", "Salta", "Atla"],
"عكس": ["Reverse", "Inverse", "Reversa", "Yön değiştir"],
"غيّر اللون": ["Change color", "Change de couleur", "Cambia color", "Renk değiştir"],
"قطعة": ["Piece", "Pion", "Ficha", "Taş"]
};
const P2 = [["^(\\d+) مسارات$", ["$1 tracks", "$1 voies", "$1 vías", "$1 ray"]], ["^المرحلة (\\d+)$", ["Stage $1", "Étape $1", "Etapa $1", "Aşama $1"]], ["^تعال نلعب «سكة النغم»! الكود (\\w+)$", ["Let's play Rail Melody! Code $1", "Viens jouer à Rail Mélodie ! Code $1", "¡Vamos a jugar a Tren Melodía! Código $1", "Ray Melodisi oynayalım! Kod $1"]], ["^ننتظر (\\d+) لاعبين$", ["Waiting for $1 players", "Encore $1 joueurs", "Faltan $1 jugadores", "$1 oyuncu bekleniyor"]], ["^الدور على (.+)$", ["$1 is up", "À $1 de jouer", "Turno de $1", "Sıra: $1"]], ["^(.+) انقطع، ننتظره\\.\\.\\.$", ["$1 lost connection, waiting...", "$1 déconnecté, on attend...", "$1 se desconectó, esperamos...", "$1 koptu, bekleniyor..."]], ["^الشوط (\\d+)$", ["Frame $1", "Manche $1", "Ronda $1", "Oyun $1"]], ["^تعال نلعب بلياردو! الكود (\\w+)$", ["Let's play billiards! Code $1", "Viens jouer au billard ! Code $1", "¡Vamos a jugar al billar! Código $1", "Bilardo oynayalım! Kod $1"]], ["^باقي (\\d+)$", ["$1 left", "Reste $1", "Quedan $1", "$1 kaldı"]], ["^طلع بالجولة (\\d+)$", ["Out in round $1", "Sorti manche $1", "Fuera en ronda $1", "$1. turda elendi"]], ["^سؤال (\\d+) من (\\d+)$", ["Question $1 of $2", "Question $1 sur $2", "Pregunta $1 de $2", "Soru $1 / $2"]], ["^مساعدة: رقم من (\\d+) خانات$", ["Hint: a number with $1 digits", "Indice : un nombre à $1 chiffres", "Pista: un número de $1 cifras", "İpucu: $1 haneli sayı"]], ["^نسبة التمويه: (\\d+)%$", ["Camouflage: $1%", "Camouflage : $1 %", "Camuflaje: $1 %", "Kamuflaj: %$1"]], ["^باقي مختبئين: (\\d+)$", ["Still hiding: $1", "Encore cachés : $1", "Aún escondidos: $1", "Saklanan: $1"]], ["^المستوى (\\d+)$", ["Level $1", "Niveau $1", "Nivel $1", "Seviye $1"]], ["^(\\d+) ث$", ["$1 s", "$1 s", "$1 s", "$1 sn"]], ["^الجولات: (\\d+)$", ["Rounds: $1", "Manches : $1", "Rondas: $1", "Tur: $1"]], ["^الوقت: (\\d+)$", ["Time: $1 s", "Temps : $1 s", "Tiempo: $1 s", "Süre: $1 sn"]], ["^جولة (\\d+) من (\\d+)$", ["Round $1 of $2", "Manche $1 sur $2", "Ronda $1 de $2", "Tur $1 / $2"]], ["^السلسلة: (\\d+)$", ["Streak: $1", "Série : $1", "Racha: $1", "Seri: $1"]], ["^أفضل نتيجة لك: (\\d+)$", ["Your best: $1", "Ton record : $1", "Tu récord: $1", "En iyi skorun: $1"]], ["^ادخل الغرفة (\\w+)$", ["Join room $1", "Entrer dans la salle $1", "Entrar en la sala $1", "$1 odasına gir"]], ["^ادخل المعركة (\\w+)$", ["Join battle $1", "Rejoindre le combat $1", "Entrar en la batalla $1", "$1 savaşına katıl"]], ["^(\\d+) نقطة$", ["$1 pts", "$1 pts", "$1 pts", "$1 puan"]], ["^(\\d+) صوت$", ["$1 votes", "$1 votes", "$1 votos", "$1 oy"]], ["^(\\d+) صح$", ["$1 right", "$1 justes", "$1 aciertos", "$1 doğru"]], ["^(\\d+) كلمات$", ["$1 words", "$1 mots", "$1 palabras", "$1 kelime"]], ["^لم تُعرف: (.+)$", ["Missed: $1", "Ratés : $1", "Falladas: $1", "Bilinemeyenler: $1"]], ["^الفائز: (.+)$", ["Winner: $1", "Vainqueur : $1", "Ganador: $1", "Kazanan: $1"]], ["^نجم السهرة: (.+)$", ["Star of the night: $1", "Star de la soirée : $1", "Estrella de la noche: $1", "Gecenin yıldızı: $1"]], ["^بطل المعركة: (.+)$", ["Battle champion: $1", "Champion : $1", "Campeón: $1", "Savaşın şampiyonu: $1"]], ["^صوّت له: (.+)$", ["Voted by: $1", "Votes de : $1", "Votado por: $1", "Oy verenler: $1"]], ["^صوّت على (.+)$", ["Voted for $1", "A voté pour $1", "Votó por $1", "$1 için oy verdi"]], ["^(.+) خلص أولاً!$", ["$1 finished first!", "$1 a fini en premier !", "¡$1 terminó primero!", "İlk bitiren: $1!"]], ["^(.+) يرسم$", ["$1 is drawing", "$1 dessine", "$1 dibuja", "$1 çiziyor"]], ["^ارسم: (.+)$", ["Draw: $1", "Dessine : $1", "Dibuja: $1", "Çiz: $1"]], ["^(.+) يسأل (.+)$", ["$1 asks $2", "$1 interroge $2", "$1 pregunta a $2", "$1, $2 kişisine soruyor"]], ["^كل الكلمات يجب أن تبدأ بحرف (.+)$", ["All words must start with $1", "Tous les mots doivent commencer par $1", "Todas deben empezar por $1", "Tüm kelimeler $1 ile başlamalı"]], ["^تحتاج هذه اللعبة إلى لاعبَين على الأقل$", ["This game needs at least 2 players", "Ce jeu demande au moins 2 joueurs", "Este juego necesita al menos 2 jugadores", "Bu oyun için en az 2 oyuncu gerekli"]], ["^تحتاج هذه اللعبة إلى (\\d+) لاعبين على الأقل$", ["This game needs at least $1 players", "Ce jeu demande au moins $1 joueurs", "Este juego necesita al menos $1 jugadores", "Bu oyun için en az $1 oyuncu gerekli"]], ["^مشكلة في الاتصال: (.+)$", ["Connection problem: $1", "Problème de connexion : $1", "Problema de conexión: $1", "Bağlantı sorunu: $1"]], ["^🌐 (\\d+) يلعبون الآن$", ["🌐 $1 playing now", "🌐 $1 en jeu", "🌐 $1 jugando ahora", "🌐 $1 kişi oynuyor"]], ["^أحسنت! من المحاولة (\\d+)$", ["Well done! On try $1", "Bravo ! À l'essai $1", "¡Bien hecho! En el intento $1", "Tebrikler! $1. denemede"]], ["^بقي لك (\\d+) من 6$", ["$1 of 6 left", "Il te reste $1 sur 6", "Te quedan $1 de 6", "6 denemeden $1 kaldı"]], ["^الرقم \\((.+)\\)$", ["Number ($1)", "Nombre ($1)", "Número ($1)", "Sayı ($1)"]], ["^لون (\\d)$", ["Color $1", "Couleur $1", "Color $1", "Renk $1"]], ["^تدرّب وحدك ضد الدرونز \\(رقمك (\\d+)\\)$", ["Train solo against drones (best $1)", "Contre des drones (record $1)", "Contra drones (récord $1)", "Dronlara karşı (rekor $1)"]], ["^(\\d+) إصابة قاضية \\| خسر (\\d+)$", ["$1 kills / $2 downs", "$1 éliminations / $2 chutes", "$1 bajas / $2 caídas", "$1 leş / $2 düşüş"]], ["^يجهّز (\\d+)%$", ["Loading $1%", "Chargement $1%", "Cargando $1%", "Yükleniyor %$1"]], ["^(\\d+) دقائق$", ["$1 minutes", "$1 minutes", "$1 minutos", "$1 dakika"]], ["^ننتظر تجهيز: (.+)$", ["Waiting for: $1", "En attente de : $1", "Esperando a: $1", "Bekleniyor: $1"]], ["^امسحوا لون قميص: (.+)$", ["Scan the shirt of: $1", "Scannez le haut de : $1", "Escaneen la camiseta de: $1", "Tişörtü taranacak: $1"]], ["^قميص (.+) يشبه قميص (.+)، غيّروا أحدهما ثم امسحوه من جديد$", ["$1 and $2 have similar shirts. Change one and rescan", "Les hauts de $1 et $2 se ressemblent. Changez-en un et rescannez", "Las camisetas de $1 y $2 se parecen. Cambien una y reescaneen", "$1 ile $2 benzer giyinmiş. Birini değiştirip tekrar tarayın"]], ["^ترجع بعد (\\d+)$", ["Back in $1", "Retour dans $1", "Vuelves en $1", "$1 sn sonra dönersin"]], ["^صوّب على (.+)$", ["Aim at $1", "Vise $1", "Apunta a $1", "$1 kişisine nişan al"]], ["^الموجة (\\d+)$", ["Wave $1", "Vague $1", "Oleada $1", "$1. dalga"]], ["^وصلت الموجة (\\d+)$", ["You reached wave $1", "Tu as atteint la vague $1", "Llegaste a la oleada $1", "$1. dalgaya ulaştın"]], ["^(\\d+) درون$", ["$1 drones", "$1 drones", "$1 drones", "$1 dron"]], ["^تعال لمعركة ليزر! الكود (\\w+)$", ["Join my laser battle! Code $1", "Rejoins mon combat laser ! Code $1", "¡Ven a mi batalla láser! Código $1", "Lazer savaşıma gel! Kod $1"]], ["^تعال نلعب «(.+)»$", ["Let's play \"$1\"", "Jouons à « $1 »", "Juguemos a «$1»", "Hadi \"$1\" oynayalım"]], ["^تعال العب معنا «(.+)»! الكود (\\w+)$", ["Come play \"$1\" with us! Code $2", "Viens jouer à « $1 » ! Code $2", "¡Ven a jugar a «$1»! Código $2", "Bizimle \"$1\" oyna! Kod $2"]], ["^جمعت (\\d+) في «(.+)»، من يغلبني؟$", ["I scored $1 in \"$2\". Who can beat me?", "J'ai fait $1 à « $2 ». Qui me bat ?", "Hice $1 en «$2». ¿Quién me gana?", "\"$2\" oyununda $1 yaptım. Beni kim geçer?"]]];
const LN = ["en", "fr", "es", "tr"].indexOf(LANG2), AR2 = /[\u0621-\u064a]/; P2.forEach(p => { p[0] = new RegExp(p[0]); });
function tr(t) {
  if (LN < 0 || !AR2.test(t)) return t; const s = t.trim(), d = X2[s]; if (d) return t.replace(s, () => d[LN]);
  for (const [r, v] of P2) { const m = s.match(r); if (m) return t.replace(s, () => v[LN].replace(/\$(\d)/g, (_, i) => X2[m[i]] ? X2[m[i]][LN] : m[i])); }
  return t;
}
// نترجم الواجهة فقط. أسماء اللاعبين ومحتوى الأسئلة تبقى كما هي (data-raw)
function tr2(root) {
  if (LN < 0) return; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) { const n = w.currentNode; if (AR2.test(n.data) && !n.parentElement.closest("script,style,[data-o],[data-l],[data-s],.slots,.secret:not(.odd),.w,.ans>b")) { const v = tr(n.data); if (v !== n.data) n.data = v; } }
  root.querySelectorAll("[placeholder],[aria-label]").forEach(e => ["placeholder", "aria-label"].forEach(a => { const v = e.getAttribute(a); if (v && AR2.test(v)) { const x = tr(v); if (x !== v) e.setAttribute(a, x); } }));
}
if (LN >= 0) {
  document.documentElement.lang = LANG2; document.documentElement.dir = "ltr"; document.title = document.title.split(" | ").map(tr).join(" | ");
  tr2(document.body); new MutationObserver(() => tr2(document.body)).observe(document.body, {childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["placeholder", "aria-label"]});
}
