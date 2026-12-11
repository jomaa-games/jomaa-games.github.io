/* جري زيزو - a small three-lane endless runner, seen from the front */
(function () {
    const ar = (value) => String(value).replace(/\d/g, (digit) => '٠١٢٣٤٥٦٧٨٩'[Number(digit)]);
    const LANES = [-1, 0, 1];
    const GOAL = 18;
    const ROUND_MS = 45000;

    window.mountRunnerGame = function mountRunnerGame(root, heroSrc, spriteSrc) {
        root.innerHTML = '';

        const wrap = document.createElement('div');
        wrap.className = 'runner-game';

        const hud = document.createElement('div');
        hud.className = 'runner-hud';
        const scorePill = document.createElement('span');
        scorePill.className = 'runner-pill score';
        const bestPill = document.createElement('span');
        bestPill.className = 'runner-pill';
        hud.append(scorePill, bestPill);

        const stage = document.createElement('div');
        stage.className = 'runner-stage';

        const sky = document.createElement('div');
        sky.className = 'runner-sky';
        const sun = document.createElement('div');
        sun.className = 'runner-sun';
        const farLayer = document.createElement('div');
        farLayer.className = 'runner-far';
        const midLayer = document.createElement('div');
        midLayer.className = 'runner-mid';
        const ground = document.createElement('div');
        ground.className = 'runner-ground';
        const lanes = document.createElement('div');
        lanes.className = 'runner-lanes';
        const player = document.createElement('div');
        player.className = 'runner-player';
        let hero;
        if (spriteSrc) {
            hero = document.createElement('div');
            hero.className = 'runner-hero is-sprite';
            hero.style.backgroundImage = 'url("' + spriteSrc + '")';
            hero.setAttribute('role', 'img');
            hero.setAttribute('aria-label', 'زيزو بيجري');
        } else {
            hero = document.createElement('img');
            hero.className = 'runner-hero';
            hero.src = heroSrc;
            hero.alt = 'زيزو';
        }
        const dust = document.createElement('span');
        dust.className = 'runner-dust';
        player.append(hero, dust);

        const banner = document.createElement('div');
        banner.className = 'runner-banner';

        const endBox = document.createElement('div');
        endBox.className = 'runner-end';
        endBox.hidden = true;
        const endHero = document.createElement('img');
        endHero.className = 'runner-end-hero';
        endHero.src = heroSrc;
        endHero.alt = 'زيزو';
        const endTitle = document.createElement('p');
        endTitle.className = 'runner-end-title';
        endTitle.textContent = 'برافو يا بطل!';
        const endStars = document.createElement('p');
        endStars.className = 'runner-end-stars';
        const endLine = document.createElement('p');
        endLine.className = 'runner-end-line';
        const again = document.createElement('button');
        again.type = 'button';
        again.className = 'runner-again';
        again.textContent = 'العب تاني';
        endBox.append(endHero, endTitle, endStars, endLine, again);

        stage.append(sky, sun, farLayer, midLayer, ground, lanes, player, banner, endBox);

        const hint = document.createElement('p');
        hint.className = 'runner-hint';
        hint.textContent = 'اسحب يمين وشمال تغيّر الحارة، اسحب لفوق تنط، ولف تحت تنزل. اجمع النجوم والمانجا.';

        wrap.append(hud, stage, hint);
        root.append(wrap);

        const state = {
            lane: 0,
            targetLane: 0,
            x: 0,
            jump: 0,
            jumping: false,
            ducking: false,
            running: true,
            finished: false,
            score: 0,
            speed: 1,
            items: [],
            elapsed: 0,
            spawnIn: 900,
            last: 0,
            best: 0,
        };

        let stopped = false;
        let raf = 0;
        let stageW = stage.clientWidth || 320;
        let stageH = stage.clientHeight || 460;

        const PLAYER_W = 96;
        const laneX = (lane) => {
            const step = stageW / 3;
            const raw = step / 2 + step * (lane + 1) - PLAYER_W / 2;
            return Math.max(0, Math.min(Math.max(0, stageW - PLAYER_W), raw));
        };

        const measure = () => {
            const w = stage.clientWidth;
            const h = stage.clientHeight;
            if (w) stageW = w;
            if (h) stageH = h;
            state.x = laneX(state.targetLane);
        };

        let resizeObserver = null;

        const updateHud = () => {
            scorePill.textContent = 'نقاط ' + ar(state.score);
            bestPill.textContent = state.best ? 'أحسن ' + ar(state.best) : 'اجمع النجوم';
        };

        const placePlayer = () => {
            const targetX = laneX(state.targetLane);
            state.x += (targetX - state.x) * 0.32;
            const lift = state.jumping ? state.jump : 0;
            const squash = state.ducking ? ' scale(1.06, 0.82)' : state.jumping ? ' scale(0.94, 1.08)' : '';
            const bob = state.jumping || state.ducking ? 0 : Math.sin(state.elapsed / 90) * 3;
            player.style.transform =
                'translate(' + state.x.toFixed(1) + 'px, ' + (-lift + bob).toFixed(1) + 'px)' + squash;
        };

        const makeItem = (kind, lane) => {
            const el = document.createElement('div');
            el.className = 'runner-item runner-' + kind;
            if (kind === 'star') {
                el.textContent = '★';
            } else if (kind === 'mango') {
                el.innerHTML = '<span class="runner-mango"></span>';
            } else if (kind === 'log') {
                el.innerHTML = '<span class="runner-log"><span></span><span></span></span>';
            } else if (kind === 'bucket') {
                el.innerHTML = '<span class="runner-bucket"></span>';
            } else if (kind === 'branch') {
                el.innerHTML = '<span class="runner-branch"></span>';
            }
            stage.append(el);
            return {
                el,
                kind,
                lane,
                y: -60,
                alive: true,
                hit: false,
                points: kind === 'star' ? 1 : kind === 'mango' ? 2 : 0,
            };
        };

        const spawn = () => {
            const roll = Math.random();
            const lane = LANES[Math.floor(Math.random() * LANES.length)];
            if (roll < 0.34) {
                state.items.push(makeItem('star', lane));
                if (Math.random() < 0.3) state.items.push(makeItem('star', lane));
            } else if (roll < 0.5) {
                state.items.push(makeItem('mango', lane));
            } else if (roll < 0.74) {
                state.items.push(makeItem('log', lane));
            } else if (roll < 0.88) {
                state.items.push(makeItem('bucket', lane));
            } else {
                state.items.push(makeItem('branch', lane));
            }
            state.spawnIn = Math.max(520, 1150 - state.speed * 130) * (0.75 + Math.random() * 0.5);
        };

        const finish = () => {
            state.finished = true;
            state.running = false;
            state.items.forEach((item) => item.el.remove());
            state.items = [];
            state.best = Math.max(state.best, state.score);
            const stars = state.score >= GOAL ? 3 : state.score >= 9 ? 2 : 1;
            endStars.textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
            endLine.textContent = 'جمعت ' + ar(state.score) + ' نقطة.';
            endBox.hidden = false;
            if (window.SFX) window.SFX.win();
            updateHud();
        };

        const reset = () => {
            state.items.forEach((item) => item.el.remove());
            state.items = [];
            state.lane = 0;
            state.targetLane = 0;
            state.x = laneX(0);
            state.jump = 0;
            state.jumping = false;
            state.ducking = false;
            state.running = true;
            state.finished = false;
            state.score = 0;
            state.speed = 1;
            state.elapsed = 0;
            state.spawnIn = 800;
            endBox.hidden = true;
            banner.classList.remove('is-shown');
            updateHud();
            placePlayer();
        };

        const crash = () => {
            if (state.finished || !state.running) return;
            banner.textContent = 'خبطنا! بنلف ونكمل';
            if (window.SFX) window.SFX.crash();
            banner.classList.add('is-shown');
            state.running = false;
            window.setTimeout(() => {
                if (stopped || state.finished) return;
                banner.classList.remove('is-shown');
                state.running = true;
            }, 900);
        };

        const step = (time) => {
            if (stopped) return;
            if (!state.last) state.last = time;
            const delta = Math.min(48, time - state.last);
            state.last = time;

            if (state.running) {
                state.elapsed += delta;
                state.speed = 1 + Math.min(1.1, state.elapsed / 42000);
                if (state.score >= GOAL || state.elapsed >= ROUND_MS) {
                    finish();
                    raf = window.requestAnimationFrame(step);
                    return;
                }
                state.spawnIn -= delta;
                if (state.spawnIn <= 0) spawn();

                if (state.jumping) {
                    state.jump += delta * 0.42;
                    if (state.jump > 96) {
                        state.jumping = false;
                        state.jump = 0;
                    }
                }

                const playerTop = stageH - 150;
                state.items.forEach((item) => {
                    if (!item.alive) return;
                    item.y += delta * 0.22 * state.speed;
                    const scale = 0.62 + Math.min(0.55, item.y / (stageH * 1.6));
                    const x = laneX(item.lane);
                    item.el.style.transform =
                        'translate(' + x.toFixed(1) + 'px, ' + item.y.toFixed(1) + 'px) scale(' + scale.toFixed(2) + ')';
                    const nearPlayer = item.y > playerTop && item.y < playerTop + 120;
                    if (nearPlayer && item.lane === state.targetLane && !item.hit) {
                        const isLow = item.kind === 'log' || item.kind === 'bucket';
                        const isHigh = item.kind === 'branch';
                        const passed = (isLow && state.jumping) || (isHigh && state.ducking);
                        if (item.points > 0) {
                            item.hit = true;
                            item.alive = false;
                            item.el.remove();
                            state.score += item.points;
                            if (window.SFX) window.SFX.coin();
                            updateHud();
                        } else if (!passed) {
                            item.hit = true;
                            crash();
                        }
                    }
                    if (item.y > stageH + 40) {
                        item.alive = false;
                        item.el.remove();
                    }
                });
                state.items = state.items.filter((item) => item.alive);
                placePlayer();
            }
            raf = window.requestAnimationFrame(step);
        };

        /* controls */
        let touchStart = null;
        const onDown = (event) => {
            const point = event.touches ? event.touches[0] : event;
            touchStart = { x: point.clientX, y: point.clientY, t: Date.now() };
        };
        const onUp = (event) => {
            if (!touchStart) return;
            const point = event.changedTouches ? event.changedTouches[0] : event;
            const dx = point.clientX - touchStart.x;
            const dy = point.clientY - touchStart.y;
            const moved = Math.abs(dx) > 26 || Math.abs(dy) > 26;
            touchStart = null;
            if (state.finished) return;
            if (!moved) {
                jump();
                return;
            }
            if (Math.abs(dx) > Math.abs(dy)) {
                move(dx > 0 ? 1 : -1);
            } else if (dy < 0) {
                jump();
            } else {
                duck();
            }
        };
        const onCancel = () => {
            touchStart = null;
        };

        const move = (direction) => {
            if (!state.running) return;
            const next = Math.max(-1, Math.min(1, state.targetLane + direction));
            state.targetLane = next;
            state.lane = next;
        };

        const jump = () => {
            if (!state.running || state.jumping) return;
            state.jumping = true;
            state.jump = 1;
            state.ducking = false;
        };

        const duck = () => {
            if (!state.running || state.ducking) return;
            state.ducking = true;
            window.setTimeout(() => {
                state.ducking = false;
            }, 520);
        };

        const onKey = (event) => {
            if (event.key === 'ArrowLeft') move(-1);
            else if (event.key === 'ArrowRight') move(1);
            else if (event.key === 'ArrowUp' || event.key === ' ') jump();
            else if (event.key === 'ArrowDown') duck();
            else return;
            event.preventDefault();
        };

        stage.addEventListener('touchstart', onDown, { passive: true });
        stage.addEventListener('touchend', onUp, { passive: true });
        stage.addEventListener('touchcancel', onCancel, { passive: true });
        stage.addEventListener('mousedown', onDown);
        stage.addEventListener('mouseup', onUp);
        stage.addEventListener('keydown', onKey);
        stage.tabIndex = 0;
        again.addEventListener('click', reset);
        window.addEventListener('resize', measure);
        if (typeof ResizeObserver === 'function') {
            resizeObserver = new ResizeObserver(() => measure());
            resizeObserver.observe(stage);
        }

        measure();
        state.x = laneX(0);
        updateHud();
        placePlayer();
        raf = window.requestAnimationFrame(step);

        return () => {
            stopped = true;
            window.cancelAnimationFrame(raf);
            window.removeEventListener('resize', measure);
            if (resizeObserver) resizeObserver.disconnect();
            stage.removeEventListener('touchstart', onDown);
            stage.removeEventListener('touchend', onUp);
            stage.removeEventListener('touchcancel', onCancel);
            stage.removeEventListener('mousedown', onDown);
            stage.removeEventListener('mouseup', onUp);
            stage.removeEventListener('keydown', onKey);
            state.items.forEach((item) => item.el.remove());
            state.items = [];
            root.innerHTML = '';
        };
    };
})();
