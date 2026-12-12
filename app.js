/* ألعاب جمعة - static app shell, hash routing, two games */
(function () {
    const PAGE_URL = 'https://www.facebook.com/61597051931823';
    const WELCOME = 'مرحبًا بكم في ألعاب جمعة — وانتظروا الجديد';
    const PAIRS = 6;

    const ar = (value) => String(value).replace(/\d/g, (digit) => '٠١٢٣٤٥٦٧٨٩'[Number(digit)]);

    const stories = [
        {
            id: 'zaqzouq',
            title: 'زقزوق وشكراً',
            lesson: 'إننا نقول شكراً.',
            about: 'زقزوق عصفور صغير بيغني وبيلعب، وبياخد من أصحابه ومايقولش شكراً. لحد ما يتعلم إن كلمة شكراً بتفرق مع اللي بيديه حاجة.',
            kind: 'حلقة كاملة',
            when: 'نزلت النهاردة ٥ العصر',
            meta: 'النهاردة ٥ العصر',
            photo: 'photos/zaqzouq.jpg',
            art: 'photos/zaqzouq-art.jpg',
            alt: 'بوستر الحلقة: زيزو وفلافلو وروهروه وزقزوق في حديقة وقت الغروب',
            href: 'https://www.facebook.com/reel/3666830783493016',
        },
        {
            id: 'batbout',
            title: 'بطبوط وصاحب النهر',
            lesson: 'متحكمش على حد من شكله.',
            about: 'بطبوط البطة الصغيرة وحماده فرس النهر في حكاية عن إن الشكل مش هو اللي يقول إحنا مين.',
            kind: 'حلقة كاملة',
            when: 'نزلت الخميس ١٠ ديسمبر',
            meta: 'الخميس ١٠ ديسمبر',
            photo: 'photos/batbout.jpg',
            alt: 'بطبوط، البطة الصفراء الصغيرة',
            href: 'https://www.facebook.com/reel/1162353963107439',
        },
        {
            id: 'salma',
            title: 'نظارة ست سلمى',
            lesson: 'ساعد الكبار، واسأل قبل ما تساعد.',
            about: 'ست سلمى ضيّعت نظارتها في ورد الحديقة، والعيال دوّروا عليها. اللي لاقاها في الآخر إن زيزو سألها هي كانت بتعمل إيه قبل كده، بدل ما يخمّن.',
            kind: 'ريل قصير',
            when: 'نزل الخميس ١٠ ديسمبر',
            meta: 'الخميس ١٠ ديسمبر',
            photo: 'photos/salma.jpg',
            alt: 'ست سلمى، السلحفاة العجوزة',
            href: 'https://www.facebook.com/reel/1900329274545732',
        },
        {
            id: 'sedq',
            title: 'قصة الصدق',
            lesson: 'الصدق بيريّح.',
            about: 'زيزو كسر برطمان العسل وخاف يقول، ورمى الغلط على القرد. وفي الآخر اعترف وارتاح.',
            kind: 'حلقة كاملة',
            when: 'نزلت التلات ٨ ديسمبر',
            meta: 'التلات ٨ ديسمبر',
            photo: 'photos/zizo.jpg',
            alt: 'زيزو، شبل الأسد الصغير',
            href: 'https://www.facebook.com/reel/1866801035173086',
        },
        {
            id: 'halawiyat',
            title: 'محل الحلويات',
            lesson: 'الصبر مفتاح الفرج.',
            about: 'زيزو وفلافلو فتحوا محل حلويات في الغابة، وكل الحيوانات جت تشتري. بس زيزو كان مستعجل، واتعلم إن اللي يستنى دوره بيوصل.',
            kind: 'حلقة كاملة',
            when: 'نزلت الاتنين ٧ ديسمبر',
            meta: 'الاتنين ٧ ديسمبر',
            photo: 'photos/flafelo.jpg',
            alt: 'فلافلو، الفيل الأزرق الصغير',
            href: 'https://www.facebook.com/reel/1710299947241388',
        },
        {
            id: 'wa3d',
            title: 'زيزو ووعده',
            lesson: 'الوعد أمانة.',
            about: 'زيزو وعد ست سلمى يسقي الشتلات قبل المغرب، وراح يلعب ونسي، وافتكر بعد ما الشمس غابت.',
            kind: 'لسه هتنزل',
            when: 'بتنزل بكرة الساعة ٥ العصر',
            meta: 'بكرة الساعة ٥ العصر',
            photo: 'photos/zizo.jpg',
            alt: 'زيزو، شبل الأسد الصغير',
            href: '',
        },
    ];

    const characters = [
        { name: 'زيزو', note: 'شبل أسد صغير وشجاع', photo: 'photos/zizo.jpg' },
        { name: 'فلافلو', note: 'فيل أزرق صغير', photo: 'photos/flafelo.jpg' },
        { name: 'زقزوق', note: 'عصفور بيغني', photo: 'photos/zaqzouq.jpg' },
        { name: 'بطبوط', note: 'بطة صفرا صغيرة', photo: 'photos/batbout.jpg' },
        { name: 'حماده', note: 'فرس النهر', photo: 'photos/hamada.jpg' },
        { name: 'ست سلمى', note: 'سلحفاة عجوزة حكيمة', photo: 'photos/salma.jpg' },
        { name: 'قردو', note: 'قرد بيحب الهزار', photo: 'photos/qirdo.jpg' },
        { name: 'روهروه', note: 'أرنب بيضة', photo: 'photos/rohroh.jpg' },
    ];

    const published = stories.filter((story) => story.href);
    const pending = stories.filter((story) => !story.href);
    const today = pending[0] || stories[0];
    const upcoming = pending.filter((story) => story.id !== today.id);

    const view = document.getElementById('view');
    const tabs = document.getElementById('tabs');
    const topbar = document.getElementById('topbar');

    let cleanup = null;

    const esc = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

    function html(markup) {
        const template = document.createElement('template');
        template.innerHTML = markup.trim();
        return template.content.firstElementChild;
    }

    function storyCard(story) {
        return (
            '<a class="card" href="#/story/' + story.id + '">' +
            '<img src="' + story.photo + '" alt="' + esc(story.alt) + '" loading="lazy">' +
            '<span class="card-body">' +
            '<span class="card-title">' + esc(story.title) + '</span>' +
            '<span class="card-lesson">' + esc(story.lesson) + '</span>' +
            '<span class="card-meta">' + esc(story.kind) + ' · ' + esc(story.meta) + '</span>' +
            '</span></a>'
        );
    }

    function gameCards() {
        return (
            '<div class="game-cards">' +
            games.map((game) =>
                '<a class="game-card" href="#/games/' + game.id + '">' +
                '<img src="' + game.photo + '" alt="' + esc(game.alt) + '">' +
                '<span class="game-card-text">' +
                '<span class="game-card-title">' + esc(game.title) + '</span>' +
                '<span class="game-card-line">' + esc(game.line) + '</span>' +
                '</span>' +
                '<span class="game-card-play">العب</span>' +
                '</a>'
            ).join('') +
            '</div>'
        );
    }

    function charactersStrip() {
        return (
            '<div class="characters">' +
            characters.map((character) =>
                '<div class="character">' +
                '<img src="' + character.photo + '" alt="' + esc(character.name) + '" loading="lazy">' +
                '<span class="character-name">' + esc(character.name) + '</span>' +
                '<span class="character-note">' + esc(character.note) + '</span>' +
                '</div>'
            ).join('') +
            '</div>'
        );
    }

    /* ---------- screens ---------- */

    function welcomeScreen() {
        return (
            '<section class="welcome">' +
            '<img class="welcome-photo" src="photos/zizo.jpg" alt="زيزو">' +
            '<h2 class="welcome-title">' + WELCOME + '</h2>' +
            '<a class="welcome-start" href="#/games">ابدأ</a>' +
            '</section>'
        );
    }

    function gamesScreen() {
        return (
            '<section class="section">' +
            '<p class="section-label">' + ar(games.length) + ' ألعاب</p>' +
            '<h2 class="section-title">ألعاب جمعة</h2>' +
            '<p>ألعاب للصغيرين، مفيش وقت ومفيش خسارة. اختار لعبة وابدأ.</p>' +
            gameCards() +
            '</section>'
        );
    }

    function homeScreen() {
        return (
            '<section class="hero">' +
            '<div class="hero-media">' +
            '<img src="' + (today.art || today.photo) + '" alt="' + esc(today.alt) + '">' +
            '<span class="hero-badge">قصة اليوم</span>' +
            '</div>' +
            '<div>' +
            '<h2 class="hero-title">' + esc(today.title) + '</h2>' +
            '<p class="hero-lesson">الدرس: ' + esc(today.lesson) + '</p>' +
            '<p class="hero-when">' + esc(today.when) + '</p>' +
            '<a class="btn" href="#/story/' + today.id + '">افتح القصة</a>' +
            '</div>' +
            '</section>' +
            '<section class="section">' +
            '<p class="section-label">' + ar(games.length) + ' ألعاب من الحكايات</p>' +
            '<h2 class="section-title">العب مع الشخصيات</h2>' +
            gameCards() +
            '</section>' +
            '<section class="section">' +
            '<p class="section-label">' + ar(published.length) + ' حكايات نزلت، وحكاية بكرة</p>' +
            '<h2 class="section-title">مكتبة الحكايات</h2>' +
            '<div class="list">' + published.concat(upcoming).map(storyCard).join('') + '</div>' +
            '<p style="margin-top:12px"><a class="btn secondary wide" href="#/library">كل الحكايات</a></p>' +
            '</section>' +
            '<section class="section">' +
            '<p class="section-label">اللي بتشوفهم في الحكايات</p>' +
            '<h2 class="section-title">شخصيات حكايات أطفال</h2>' +
            charactersStrip() +
            '</section>'
        );
    }

    function libraryScreen() {
        return (
            '<section class="section">' +
            '<p class="section-label">' + ar(published.length) + ' حكايات نزلت</p>' +
            '<h2 class="section-title">الحكايات اللي نزلت</h2>' +
            '<div class="list">' + published.map(storyCard).join('') + '</div>' +
            '</section>' +
            (pending.length
                ? '<section class="section">' +
                  '<p class="section-label">بعد شوية</p>' +
                  '<h2 class="section-title">لسه هتنزل</h2>' +
                  '<div class="list">' + pending.map(storyCard).join('') + '</div>' +
                  '</section>'
                : '')
        );
    }

    function storyScreen(story) {
        const target = story.href || PAGE_URL;
        const node = html(
            '<div>' +
            '<a class="back" href="#/library">رجوع لكل الحكايات</a>' +
            '<div class="story-head">' +
            '<img src="' + (story.poster || story.photo) + '" alt="' + esc(story.alt) + '">' +
            '<div>' +
            '<span class="story-kind">' + esc(story.kind) + '</span>' +
            '<h1 class="story-title">' + esc(story.title) + '</h1>' +
            '<p class="story-when">' + esc(story.when) + '</p>' +
            '</div>' +
            '</div>' +
            '<section class="section">' +
            '<p class="section-label">عن الحكاية</p>' +
            '<div class="note"><p class="note-title">الدرس من الحكاية</p>' + esc(story.lesson) + '</div>' +
            '<p>' + esc(story.about) + '</p>' +
            '<div class="btn-row">' +
            (story.href
                ? '<a class="btn" href="' + story.href + '" target="_blank" rel="noopener">اتفرج على الحكاية</a>'
                : '<a class="btn" href="' + PAGE_URL + '" target="_blank" rel="noopener">افتح صفحتنا على فيسبوك</a>') +
            '<a class="btn secondary" href="' + PAGE_URL + '" target="_blank" rel="noopener">صفحة حكايات أطفال</a>' +
            '</div>' +
            (story.href ? '' : '<p class="caption">الحلقة لسه ما نزلتش. هتلاقيها على صفحتنا الساعة ٥ العصر.</p>') +
            '</section>' +
            '<section class="section">' +
            '<p class="section-label">إنت واللي معاك</p>' +
            '<h2 class="section-title">شارك رأيك</h2>' +
            '<div class="btn-row">' +
            '<button class="btn secondary" type="button" id="like">لايك</button>' +
            '<a class="btn secondary" id="share" href="https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(target) + '" target="_blank" rel="noopener">شير على فيسبوك</a>' +
            '<button class="btn secondary" type="button" id="copy">انسخ اللينك</button>' +
            '</div>' +
            '<div class="note" style="margin-top:10px"><p class="note-title">اللايك والتعليق</p>' +
            'اللايك والتعليق هنا بيتسجلوا على الشاشة طول ما التطبيق مفتوح، ومش بيتحفظوا بعد ما تقفله. لسه مفيش سيرفر بيجمع تعليقات الناس، فمش هتلاقي تعليقات من حد غيرك، ومفيش عدّاد لايكات.' +
            '</div>' +
            '<div class="comments" style="margin-top:10px">' +
            '<input class="comment-field" id="draft" type="text" placeholder="اكتب تعليقك" aria-label="اكتب تعليقك">' +
            '<div class="btn-row"><button class="btn" type="button" id="send">ابعت التعليق</button></div>' +
            '<p class="empty" id="empty">لسه مفيش تعليقات هنا. أول تعليق هيتكتب في المكان ده.</p>' +
            '<ul class="comment-list" id="comment-list"></ul>' +
            '</div>' +
            '</section>' +
            '</div>'
        );

        const likeBtn = node.querySelector('#like');
        const copyBtn = node.querySelector('#copy');
        const draft = node.querySelector('#draft');
        const sendBtn = node.querySelector('#send');
        const empty = node.querySelector('#empty');
        const list = node.querySelector('#comment-list');
        let liked = false;
        const comments = [];

        likeBtn.addEventListener('click', () => {
            liked = !liked;
            likeBtn.textContent = liked ? 'إنت عملت لايك' : 'لايك';
        });

        copyBtn.addEventListener('click', () => {
            const done = () => {
                copyBtn.textContent = 'اتنسخ';
                window.setTimeout(() => { copyBtn.textContent = 'انسخ اللينك'; }, 1600);
            };
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(target).then(done).catch(done);
            } else {
                done();
            }
        });

        const addComment = () => {
            const text = draft.value.trim();
            if (!text) return;
            comments.push(text);
            draft.value = '';
            empty.hidden = true;
            const item = document.createElement('li');
            const who = document.createElement('span');
            who.className = 'comment-who';
            who.textContent = 'إنت';
            const body = document.createElement('span');
            body.textContent = text;
            item.append(who, body);
            list.append(item);
        };

        sendBtn.addEventListener('click', addComment);
        draft.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') addComment();
        });

        return node;
    }

    function aboutScreen() {
        const node = html(
            '<div>' +
            '<section class="section">' +
            '<p class="section-label">ألعاب جمعة</p>' +
            '<h2 class="section-title">التطبيق ده تبع مين</h2>' +
            '<p>ده تطبيق صفحة «حكايات أطفال» على فيسبوك. الحكايات كلها من إنتاجنا، وبتنزّل كل يوم الساعة ٥ العصر على الصفحة.</p>' +
            '<p>التطبيق للأطفال من ٣ لـ ١٠ سنين ولأهلهم. القصص بالعامية المصرية، وكل قصة ليها عبرة واضحة.</p>' +
            '</section>' +
            '<section class="section">' +
            '<p class="section-label">دلوقتي</p>' +
            '<h2 class="section-title">إيه اللي شغال</h2>' +
            '<dl class="facts">' +
            '<div class="fact"><dt>الألعاب</dt><dd>لعبة الذاكرة وفرقعة البالونات، وبيتشغلوا من غير نت</dd></div>' +
            '<div class="fact"><dt>الفيديو</dt><dd>زرار «اتفرج» بيفتح البوست الأصلي على صفحتنا</dd></div>' +
            '<div class="fact"><dt>اللايك</dt><dd>بيتسجل على الشاشة طول ما التطبيق مفتوح</dd></div>' +
            '<div class="fact"><dt>التعليق</dt><dd>بيتكتب على الشاشة بس، ومش بيتحفظ</dd></div>' +
            '<div class="fact"><dt>الشير</dt><dd>بيفتح فيسبوك، أو تنسخ اللينك وتبعته</dd></div>' +
            '<div class="fact"><dt>الحكايات</dt><dd>قصة جديدة كل يوم الساعة ٥ العصر</dd></div>' +
            '</dl>' +
            '<div class="note" style="margin-top:10px"><p class="note-title">اللي لسه مش شغال</p>' +
            'مفيش تعليقات من ناس تانية، ومفيش عدّاد مشاهدات، ومفيش حساب بيتعمل. اللايكات والتعليقات اللي بتكتبها هنا محدش غيرك بيشوفها، وأول ما تقفل التطبيق بترجع من الأول.' +
            '</div>' +
            '</section>' +
            '<section class="section">' +
            '<p class="section-label">زي تطبيق على موبايلك</p>' +
            '<h2 class="section-title">ثبّته على شاشة الموبايل</h2>' +
            '<div class="btn-row" style="margin-bottom:10px"><button class="btn" type="button" id="install">ثبّت التطبيق</button></div>' +
            '<ol class="steps">' +
            '<li>افتح اللينك في كروم على الأندرويد.</li>' +
            '<li>دوس على النقط التلاتة اللي فوق.</li>' +
            '<li>اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</li>' +
            '<li>هتلاقي أيقونة ألعاب جمعة مع تطبيقاتك، وبتفتح لوحدها من غير شريط المتصفح.</li>' +
            '</ol>' +
            '<p class="caption">التطبيق بيفتح من غير نت بعد أول مرة، لأن اللعبتين والحكايات كلهم محفوظين على الموبايل.</p>' +
            '<p class="caption" id="install-note"></p>' +
            '</section>' +
            '<section class="section">' +
            '<p class="section-label">الصفحة</p>' +
            '<h2 class="section-title">تلاقينا هنا</h2>' +
            '<a class="btn" href="' + PAGE_URL + '" target="_blank" rel="noopener">صفحة حكايات أطفال على فيسبوك</a>' +
            '</section>' +
            '</div>'
        );

        const installBtn = node.querySelector('#install');
        const note = node.querySelector('#install-note');
        installBtn.addEventListener('click', () => {
            if (window.__installPrompt) {
                window.__installPrompt.prompt();
                window.__installPrompt.userChoice.then(() => {
                    window.__installPrompt = null;
                    note.textContent = 'لو التثبيت ما ظهرش، اتبع الخطوات اللي فوق من قايمة كروم.';
                });
            } else {
                note.textContent = 'لو زرار التثبيت مش ظاهر عندك، اتبع الخطوات اللي فوق من قايمة كروم.';
            }
        });
        return node;
    }

    /* ---------- memory game ---------- */

    function makeDeck() {
        const cards = [];
        characters.slice(0, PAIRS).forEach((character, index) => {
            cards.push({ uid: index * 2, id: character.name, name: character.name, photo: character.photo });
            cards.push({ uid: index * 2 + 1, id: character.name, name: character.name, photo: character.photo });
        });
        for (let i = cards.length - 1; i > 0; i -= 1) {
            const j = Math.floor(Math.random() * (i + 1));
            const swap = cards[i];
            cards[i] = cards[j];
            cards[j] = swap;
        }
        return cards;
    }

    function starsFor(tries) {
        if (tries <= 8) return 3;
        if (tries <= 12) return 2;
        return 1;
    }

    function memoryScreen() {
        const node = html(
            '<div>' +
            '<a class="back" href="#/games">رجوع للألعاب</a>' +
            '<section class="section" style="margin-top:6px">' +
            '<h2 class="section-title">لعبة الذاكرة</h2>' +
            '<p class="game-hint">افتح كرتين وطابق الشخصيات. مفيش وقت ومفيش خسارة.</p>' +
            '<div class="game">' +
            '<div class="game-status"><span id="found">لقيته ٠ من ٦</span><span id="tries">محاولات ٠</span></div>' +
            '<div class="game-grid" id="grid"></div>' +
            '<div id="footer"></div>' +
            '</div>' +
            '</section>' +
            '</div>'
        );

        const grid = node.querySelector('#grid');
        const foundEl = node.querySelector('#found');
        const triesEl = node.querySelector('#tries');
        const footer = node.querySelector('#footer');

        let deck = makeDeck();
        let open = [];
        let matched = [];
        let tries = 0;
        let busy = false;
        let timers = [];

        const clearTimers = () => {
            timers.forEach((id) => window.clearTimeout(id));
            timers = [];
        };

        const hint = () => {
            footer.innerHTML = '<p class="game-hint">افتح كرتين. لو الشخصيتين نفس الحاجة، يفضلوا مفتوحين.</p>';
        };

        const paint = () => {
            foundEl.textContent = 'لقيته ' + ar(matched.length) + ' من ' + ar(PAIRS);
            triesEl.textContent = 'محاولات ' + ar(tries);
        };

        const win = () => {
            const stars = starsFor(tries);
            footer.innerHTML =
                '<div class="game-win"><p class="game-win-title">برافو! خلصت اللعبة</p>' +
                '<p class="game-stars">' + '★'.repeat(stars) + '☆'.repeat(3 - stars) + '</p>' +
                '<p class="game-win-line">لقيت ' + ar(PAIRS) + ' شخصيات في ' + ar(tries) + ' محاولة.</p>' +
                '<button class="btn" type="button" id="again">العب تاني</button></div>';
            footer.querySelector('#again').addEventListener('click', restart);
        };

        const render = () => {
            grid.innerHTML = '';
            deck.forEach((card) => {
                const isOpen = open.indexOf(card.uid) >= 0 || matched.indexOf(card.id) >= 0;
                const tile = document.createElement('button');
                tile.type = 'button';
                tile.className = 'game-tile' + (isOpen ? ' is-open' : '') + (matched.indexOf(card.id) >= 0 ? ' is-matched' : '');
                tile.setAttribute('aria-label', isOpen ? card.name : 'كارت مقفول');
                tile.innerHTML =
                    '<span class="tile-inner"><span class="tile-back" aria-hidden="true">★</span>' +
                    '<span class="tile-front"><img src="' + card.photo + '" alt=""><span class="tile-name">' + esc(card.name) + '</span></span></span>';
                tile.addEventListener('click', () => flip(card));
                grid.append(tile);
            });
        };

        const flip = (card) => {
            if (busy || matched.length === PAIRS) return;
            if (open.length >= 2) return;
            if (open.indexOf(card.uid) >= 0 || matched.indexOf(card.id) >= 0) return;
            open.push(card.uid);
            render();
            if (open.length !== 2) return;

            const first = deck.find((item) => item.uid === open[0]);
            const second = deck.find((item) => item.uid === open[1]);
            tries += 1;
            paint();

            if (first && second && first.id === second.id) {
                timers.push(window.setTimeout(() => {
                    if (matched.indexOf(first.id) < 0) matched.push(first.id);
                    open = [];
                    render();
                    paint();
                    if (window.SFX) window.SFX.match();
                    if (matched.length === PAIRS) win();
                }, 480));
                return;
            }

            busy = true;
            timers.push(window.setTimeout(() => {
                open = [];
                busy = false;
                render();
            }, 900));
        };

        const restart = () => {
            clearTimers();
            deck = makeDeck();
            open = [];
            matched = [];
            tries = 0;
            busy = false;
            render();
            paint();
            hint();
        };

        render();
        paint();
        hint();

        node.__cleanup = clearTimers;
        return node;
    }

    function balloonScreen() {
        const node = html(
            '<div>' +
            '<a class="back" href="#/games">رجوع للألعاب</a>' +
            '<section class="section" style="margin-top:6px">' +
            '<h2 class="section-title">فرقعة البالونات</h2>' +
            '<p class="game-hint">دوس على البالونات وهي طايرة. الدهبية بتدي تلات نقط.</p>' +
            '<div class="balloon-host" id="balloon-host"></div>' +
            '</section>' +
            '</div>'
        );
        const host = node.querySelector('#balloon-host');
        const stop = window.mountBalloonGame(host, 'photos/zizo.jpg');
        node.__cleanup = () => {
            if (typeof stop === 'function') stop();
        };
        return node;
    }

    function runnerScreen() {
        const node = html(
            '<div>' +
            '<a class="back" href="#/games">رجوع للألعاب</a>' +
            '<section class="section" style="margin-top:6px">' +
            '<h2 class="section-title">جري زيزو</h2>' +
            '<p class="game-hint">زيزو بيجري وبيجمع النجوم والمانجا. اسحب يمين وشمال، لفوق تنط، ولتحت تنزل.</p>' +
            '<div class="runner-host" id="runner-host"></div>' +
            '</section>' +
            '</div>'
        );
        const host = node.querySelector('#runner-host');
        const stop = window.mountRunnerGame(host, 'photos/zizo.jpg', 'photos/zizo-run.png');
        node.__cleanup = () => {
            if (typeof stop === 'function') stop();
        };
        return node;
    }

    const games = [
        {
            id: 'memory',
            title: 'لعبة الذاكرة',
            line: 'افتح كرتين وطابق الشخصيات',
            photo: 'photos/zizo.jpg',
            alt: 'زيزو',
            screen: memoryScreen,
        },
        {
            id: 'balloons',
            title: 'فرقعة البالونات',
            line: 'دوس على البالونات وهي طايرة',
            photo: 'photos/flafelo.jpg',
            alt: 'فلافلو',
            screen: balloonScreen,
        },
        {
            id: 'runner',
            title: 'جري زيزو',
            line: 'اجري واجمع النجوم والمانجا',
            photo: 'photos/zizo.jpg',
            alt: 'زيزو',
            screen: runnerScreen,
        },
    ];

    /* ---------- router ---------- */

    function render() {
        if (typeof cleanup === 'function') {
            try { cleanup(); } catch (error) { /* ignore */ }
        }
        cleanup = null;

        const raw = window.location.hash.replace(/^#\/?/, '').replace(/\/+$/, '');
        const parts = raw.split('/').filter(Boolean);
        let node;
        let activeTab = '';
        let title = 'ألعاب جمعة';

        if (parts.length === 0) {
            node = html(welcomeScreen());
            tabs.hidden = true;
            topbar.style.display = 'none';
            view.replaceChildren(node);
            document.title = title;
            window.scrollTo(0, 0);
            return;
        }

        tabs.hidden = false;
        topbar.style.display = parts[0] === 'games' && parts[1] ? 'none' : '';

        if (parts[0] === 'home') {
            node = html(homeScreen());
            activeTab = 'home';
        } else if (parts[0] === 'library') {
            node = html(libraryScreen());
            activeTab = 'library';
        } else if (parts[0] === 'about') {
            node = aboutScreen();
            activeTab = 'about';
        } else if (parts[0] === 'games') {
            if (parts[1]) {
                const game = games.find((item) => item.id === parts[1]);
                if (game) {
                    node = game.screen();
                    cleanup = node.__cleanup || null;
                    activeTab = 'games';
                    title = game.title + ' · ألعاب جمعة';
                }
            }
            if (!node) {
                node = html(gamesScreen());
                activeTab = 'games';
                title = 'ألعاب · ألعاب جمعة';
            }
        } else if (parts[0] === 'story') {
            const story = stories.find((item) => item.id === parts[1]);
            if (story) {
                node = storyScreen(story);
                title = story.title + ' · ألعاب جمعة';
            }
        }

        if (!node) {
            window.location.replace('#/');
            return;
        }

        view.replaceChildren(node);
        Array.prototype.forEach.call(tabs.querySelectorAll('a'), (link) => {
            if (link.dataset.route === activeTab) {
                link.setAttribute('aria-current', 'page');
            } else {
                link.removeAttribute('aria-current');
            }
        });
        document.title = title;
        window.scrollTo(0, 0);
    }

    window.addEventListener('hashchange', render);
    render();

    /* install prompt */
    window.addEventListener('beforeinstallprompt', (event) => {
        event.preventDefault();
        window.__installPrompt = event;
    });

    /* service worker */
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('sw.js').catch(() => {});
        });
    }
})();
