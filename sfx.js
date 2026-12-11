/* أصوات خفيفة + زرار كتم بيفتكر الاختيار */
(function () {
    const KEY = 'jomaa-games-muted';
    let muted = false;
    try { muted = window.localStorage.getItem(KEY) === '1'; } catch (error) { muted = false; }
    let ctx = null;

    const audio = () => {
        if (!ctx) {
            const Ctor = window.AudioContext || window.webkitAudioContext;
            if (!Ctor) return null;
            ctx = new Ctor();
        }
        if (ctx.state === 'suspended') ctx.resume();
        return ctx;
    };

    const tone = (freq, dur, type, gain, slideTo) => {
        const c = audio();
        if (!c || muted) return;
        const osc = c.createOscillator();
        const vol = c.createGain();
        osc.type = type || 'sine';
        osc.frequency.setValueAtTime(freq, c.currentTime);
        if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
        vol.gain.setValueAtTime(0.0001, c.currentTime);
        vol.gain.exponentialRampToValueAtTime(gain || 0.16, c.currentTime + 0.012);
        vol.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
        osc.connect(vol).connect(c.destination);
        osc.start();
        osc.stop(c.currentTime + dur + 0.03);
    };

    const burst = (dur, gain) => {
        const c = audio();
        if (!c || muted) return;
        const frames = Math.floor(c.sampleRate * dur);
        const buffer = c.createBuffer(1, frames, c.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < frames; i += 1) {
            data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / frames, 2.6);
        }
        const src = c.createBufferSource();
        const filter = c.createBiquadFilter();
        const vol = c.createGain();
        filter.type = 'bandpass';
        filter.frequency.value = 900;
        filter.Q.value = 0.9;
        vol.gain.value = gain || 0.22;
        src.buffer = buffer;
        src.connect(filter).connect(vol).connect(c.destination);
        src.start();
    };

    let button = null;
    const paint = () => {
        if (!button) return;
        button.textContent = muted ? 'الصوت مقفول' : 'الصوت شغال';
        button.classList.toggle('is-muted', muted);
        button.setAttribute('aria-pressed', muted ? 'false' : 'true');
    };

    window.SFX = {
        pop() { burst(0.14, 0.3); tone(300, 0.09, 'triangle', 0.12, 170); },
        coin() { tone(880, 0.09, 'triangle', 0.13); window.setTimeout(() => tone(1320, 0.11, 'triangle', 0.11), 65); },
        crash() { tone(190, 0.18, 'sawtooth', 0.1, 85); },
        match() { tone(660, 0.09, 'sine', 0.12); window.setTimeout(() => tone(990, 0.13, 'sine', 0.1), 75); },
        win() { [523, 659, 784, 1046].forEach((f, i) => window.setTimeout(() => tone(f, 0.2, 'triangle', 0.12), i * 110)); },
        get muted() { return muted; },
        toggle() {
            muted = !muted;
            try { window.localStorage.setItem(KEY, muted ? '1' : '0'); } catch (error) { /* ignore */ }
            paint();
            return muted;
        },
    };

    const start = () => {
        if (document.querySelector('.sfx-toggle')) return;
        button = document.createElement('button');
        button.type = 'button';
        button.className = 'sfx-toggle';
        button.addEventListener('click', () => { window.SFX.toggle(); });
        document.body.append(button);
        paint();
    };
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start);
    } else {
        start();
    }
})();
