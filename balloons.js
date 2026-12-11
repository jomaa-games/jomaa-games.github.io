/* فرقعة البالونات - a small balloon popping game */
(function () {
    const LEVELS = [6, 8, 10];
    const COLORS = ['#ef6a7a', '#7ac7ef', '#8fd18b', '#c79bea', '#f5a45c'];

    const ar = (value) => String(value).replace(/\d/g, (digit) => '٠١٢٣٤٥٦٧٨٩'[Number(digit)]);

    window.mountBalloonGame = function mountBalloonGame(root, heroSrc) {
        root.innerHTML = '';

        const wrap = document.createElement('div');
        wrap.className = 'balloon-game';

        const hud = document.createElement('div');
        hud.className = 'balloon-hud';
        const levelEl = document.createElement('span');
        levelEl.className = 'balloon-pill';
        const progressEl = document.createElement('span');
        progressEl.className = 'balloon-pill';
        const scoreEl = document.createElement('span');
        scoreEl.className = 'balloon-pill score';
        hud.append(levelEl, progressEl, scoreEl);

        const stage = document.createElement('div');
        stage.className = 'balloon-stage';
        const sun = document.createElement('div');
        sun.className = 'balloon-sun';
        stage.append(sun);
        [['14%', '60px', '0.9'], ['60%', '140px', '1.15'], ['22%', '210px', '0.75']].forEach(([left, top, scale]) => {
            const cloud = document.createElement('div');
            cloud.className = 'balloon-cloud';
            cloud.style.left = left;
            cloud.style.top = top;
            cloud.style.transform = 'scale(' + scale + ')';
            stage.append(cloud);
        });

        const banner = document.createElement('div');
        banner.className = 'balloon-banner';
        stage.append(banner);

        const endBox = document.createElement('div');
        endBox.className = 'balloon-end';
        endBox.hidden = true;
        const hero = document.createElement('img');
        hero.className = 'balloon-hero';
        hero.src = heroSrc;
        hero.alt = 'زيزو';
        const endTitle = document.createElement('p');
        endTitle.className = 'balloon-end-title';
        endTitle.textContent = 'برافو يا بطل!';
        const endStars = document.createElement('p');
        endStars.className = 'balloon-end-stars';
        const endLine = document.createElement('p');
        endLine.className = 'balloon-end-line';
        const again = document.createElement('button');
        again.type = 'button';
        again.className = 'balloon-again';
        again.textContent = 'العب تاني';
        endBox.append(hero, endTitle, endStars, endLine, again);
        stage.append(endBox);

        const hint = document.createElement('p');
        hint.className = 'balloon-hint';
        hint.textContent = 'دوس على البالون قبل ما يطير فوق';

        wrap.append(hud, stage, hint);
        root.append(wrap);

        const state = {
            level: 0,
            popped: 0,
            score: 0,
            misses: 0,
            running: true,
            finished: false,
            balloons: [],
            lastSpawn: 0,
            lastFrame: 0,
        };

        let stopped = false;
        let frameId = 0;

        const updateHud = () => {
            levelEl.textContent = 'المستوى ' + ar(state.level + 1) + ' من ' + ar(LEVELS.length);
            progressEl.textContent = 'بالونات ' + ar(state.popped) + ' من ' + ar(LEVELS[state.level]);
            scoreEl.textContent = 'نقاط ' + ar(state.score);
        };

        const spawn = () => {
            const stageWidth = stage.clientWidth || 320;
            const stageHeight = stage.clientHeight || 420;
            const gold = Math.random() < 0.18;
            const el = document.createElement('button');
            el.type = 'button';
            el.className = 'balloon shape-' + (1 + Math.floor(Math.random() * 3)) + (gold ? ' is-gold' : '');
            el.setAttribute('aria-label', 'بالونة');
            const body = document.createElement('span');
            body.className = 'balloon-body';
            if (!gold) body.style.setProperty('--balloon-color', COLORS[Math.floor(Math.random() * COLORS.length)]);
            const string = document.createElement('span');
            string.className = 'balloon-string';
            el.append(body, string);

            const balloon = {
                el,
                x: 12 + Math.random() * Math.max(8, stageWidth - 90),
                y: stageHeight - 40,
                vy: 1.05 + state.level * 0.22 + Math.random() * 0.35,
                sway: 12 + Math.random() * 16,
                phase: Math.random() * Math.PI * 2,
                gold,
                alive: true,
            };
            el.style.left = '0px';
            el.style.top = '0px';
            el.style.transform = 'translate(' + balloon.x + 'px, ' + balloon.y + 'px)';
            el.addEventListener('pointerdown', (event) => {
                event.stopPropagation();
                pop(balloon);
            });
            el.addEventListener('keydown', (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    pop(balloon);
                }
            });
            stage.append(el);
            state.balloons.push(balloon);
        };

        const burst = (x, y, color) => {
            for (let i = 0; i < 7; i += 1) {
                const bit = document.createElement('span');
                bit.className = 'balloon-bit';
                bit.style.background = color;
                bit.style.left = x + 'px';
                bit.style.top = y + 'px';
                const angle = (Math.PI * 2 * i) / 7;
                bit.style.setProperty('--dx', Math.cos(angle) * (34 + Math.random() * 20) + 'px');
                bit.style.setProperty('--dy', Math.sin(angle) * (34 + Math.random() * 20) + 'px');
                stage.append(bit);
                window.setTimeout(() => bit.remove(), 520);
            }
        };

        const pop = (balloon) => {
            if (!balloon.alive || state.finished) return;
            balloon.alive = false;
            const rect = balloon.el.getBoundingClientRect();
            const stageRect = stage.getBoundingClientRect();
            const cx = rect.left - stageRect.left + rect.width / 2;
            const cy = rect.top - stageRect.top + rect.height / 2;
            burst(cx, cy, balloon.gold ? '#f2c14e' : '#ffffff');
            if (window.SFX) window.SFX.pop();
            const ring = document.createElement('span');
            ring.className = 'balloon-ring';
            ring.style.left = cx + 'px';
            ring.style.top = cy + 'px';
            stage.append(ring);
            window.setTimeout(() => ring.remove(), 480);
            for (let i = 0; i < 6; i += 1) {
                const spark = document.createElement('span');
                spark.className = 'balloon-spark';
                spark.style.left = cx + 'px';
                spark.style.top = cy + 'px';
                const a = (Math.PI * 2 * i) / 6 + Math.random();
                spark.style.setProperty('--sx', Math.cos(a) * (26 + Math.random() * 22) + 'px');
                spark.style.setProperty('--sy', Math.sin(a) * (26 + Math.random() * 22) + 'px');
                stage.append(spark);
                window.setTimeout(() => spark.remove(), 580);
            }
            const plus = document.createElement('span');
            plus.className = 'balloon-plus';
            plus.textContent = '+' + ar(balloon.gold ? 3 : 1);
            plus.style.left = rect.left - stageRect.left + 'px';
            plus.style.top = rect.top - stageRect.top + 'px';
            stage.append(plus);
            window.setTimeout(() => plus.remove(), 720);
            balloon.el.remove();
            state.score += balloon.gold ? 3 : 1;
            state.popped += 1;
            updateHud();
            if (state.popped >= LEVELS[state.level]) nextLevel();
        };

        const clearBalloons = () => {
            state.balloons.forEach((balloon) => {
                balloon.alive = false;
                balloon.el.remove();
            });
            state.balloons = [];
        };

        const finish = () => {
            state.finished = true;
            state.running = false;
            const stars = state.misses <= 3 ? 3 : state.misses <= 8 ? 2 : 1;
            endStars.textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
            endLine.textContent = 'جمعت ' + ar(state.score) + ' نقطة.';
            endBox.hidden = false;
        };

        const nextLevel = () => {
            state.running = false;
            clearBalloons();
            if (state.level + 1 >= LEVELS.length) {
                finish();
                return;
            }
            banner.textContent = 'المستوى ' + ar(state.level + 2) + '!';
            banner.classList.add('is-shown');
            window.setTimeout(() => {
                banner.classList.remove('is-shown');
                state.level += 1;
                state.popped = 0;
                updateHud();
                state.running = true;
                state.lastSpawn = 0;
            }, 1300);
        };

        const reset = () => {
            clearBalloons();
            state.level = 0;
            state.popped = 0;
            state.score = 0;
            state.misses = 0;
            state.finished = false;
            state.running = true;
            state.lastSpawn = 0;
            endBox.hidden = true;
            banner.classList.remove('is-shown');
            updateHud();
        };

        const frame = (time) => {
            if (stopped) return;
            if (!state.lastFrame) state.lastFrame = time;
            const delta = Math.min(48, time - state.lastFrame);
            state.lastFrame = time;
            if (state.running) {
                state.lastSpawn += delta;
                const gap = Math.max(520, 950 - state.level * 140);
                const onScreen = state.balloons.filter((balloon) => balloon.alive).length;
                if (state.lastSpawn > gap && onScreen < 4) {
                    state.lastSpawn = 0;
                    spawn();
                }
                state.balloons.forEach((balloon) => {
                    if (!balloon.alive) return;
                    balloon.y -= balloon.vy * (delta / 16.7);
                    balloon.phase += 0.03;
                    const x = balloon.x + Math.sin(balloon.phase) * balloon.sway;
                    balloon.el.style.transform = 'translate(' + x + 'px, ' + balloon.y + 'px)';
                    if (balloon.y < -110) {
                        balloon.alive = false;
                        balloon.el.remove();
                    }
                });
            }
            frameId = window.requestAnimationFrame(frame);
        };

        stage.addEventListener('pointerdown', () => {
            if (state.running) state.misses += 1;
        });

        again.addEventListener('click', reset);

        updateHud();
        frameId = window.requestAnimationFrame(frame);

        return () => {
            stopped = true;
            window.cancelAnimationFrame(frameId);
            clearBalloons();
            root.innerHTML = '';
        };
    };
})();
