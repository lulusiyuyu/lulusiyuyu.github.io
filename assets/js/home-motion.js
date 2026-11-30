const index = document.querySelector('.portfolio-index');

if (index) {
    const slider = index.querySelector('.portfolio-index-slider');
    const toggle = index.querySelector('.portfolio-index-toggle');
    const panel = index.querySelector('.portfolio-index-panel');
    let open = false;

    function setOpen(next) {
        open = next;
        index.toggleAttribute('data-open', open);
        toggle.setAttribute('aria-expanded', String(open));
        panel.inert = !open;
    }

    slider.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse') setOpen(true);
    });
    slider.addEventListener('pointerleave', event => {
        if (event.pointerType === 'mouse' && !panel.querySelector(':focus-visible')) {
            setOpen(false);
        }
    });
    toggle.addEventListener('click', () => setOpen(!open));
    panel.addEventListener('click', event => {
        if (event.target.closest('a')) setOpen(false);
    });
    document.addEventListener('pointerdown', event => {
        if (open && !slider.contains(event.target)) setOpen(false);
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && open) {
            if (panel.contains(document.activeElement)) toggle.focus();
            setOpen(false);
        }
    });

    setOpen(false);
    index.setAttribute('data-ready', '');
    requestAnimationFrame(() => {
        requestAnimationFrame(() => index.setAttribute('data-animated', ''));
    });
}

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (!reducedMotion.matches) {
    const revealObserver = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-entering');
                revealObserver.unobserve(entry.target);
            }
        }
    }, { threshold: .12 });

    document.querySelectorAll('[data-reveal]').forEach(element => revealObserver.observe(element));
}

const canvas = document.querySelector('.portfolio-wave');
const context = canvas?.getContext('2d');

if (context) {
    const pointer = { x: .5, y: .5, strength: 0 };
    const target = { ...pointer };
    const intro = canvas.parentElement;
    let width = 0;
    let height = 0;
    let visible = false;
    let phase = 0;
    let previous = null;
    let frame = 0;

    function draw(wavePhase, strength = pointer.strength) {
        const sampleCount = 90;
        const lineCount = 9;

        context.clearRect(0, 0, width, height);
        context.lineWidth = 1;
        for (let line = 0; line < lineCount; line++) {
            const offset = (line - (lineCount - 1) / 2) * .048;
            context.strokeStyle = `rgba(45, 63, 161, ${.23 + line * .031})`;
            context.beginPath();
            for (let step = 0; step <= sampleCount; step++) {
                const position = step / sampleCount;
                const x = 1 + position * (width - 2);
                const envelope = Math.sin(position * Math.PI);
                const distance = (position - pointer.x) / .22;
                const response = strength * Math.exp(-distance * distance);
                const pull = (pointer.y - .5) * .075 * response;
                const angle = position * Math.PI * 3 + line * .18 - wavePhase + response * .8;
                const wave = Math.sin(angle) * (.22 + response * .035);
                const y = (.5 + offset + (wave + pull) * envelope) * height;
                if (step === 0) context.moveTo(x, y);
                else context.lineTo(x, y);
            }
            context.stroke();
        }
    }

    function animate(timestamp) {
        const delta = previous === null ? 0 : Math.min((timestamp - previous) / 1000, .05);
        previous = timestamp;
        phase = (phase + delta * .9) % (2 * Math.PI);
        const easing = 1 - Math.exp(-delta * 10);
        pointer.x += (target.x - pointer.x) * easing;
        pointer.y += (target.y - pointer.y) * easing;
        pointer.strength += (target.strength - pointer.strength) * easing;
        draw(phase);
        frame = requestAnimationFrame(animate);
    }

    function updatePlayback() {
        const shouldAnimate = visible && !document.hidden && !reducedMotion.matches;
        if (shouldAnimate && !frame) {
            previous = null;
            frame = requestAnimationFrame(animate);
        } else if (!shouldAnimate && frame) {
            cancelAnimationFrame(frame);
            frame = 0;
            target.strength = 0;
        }
        if (reducedMotion.matches) draw(0, 0);
    }

    intro.addEventListener('pointermove', event => {
        if (event.pointerType === 'touch' || reducedMotion.matches) return;
        const bounds = canvas.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width;
        const y = (event.clientY - bounds.top) / bounds.height;
        target.x = Math.max(0, Math.min(1, x));
        target.y = Math.max(0, Math.min(1, y));
        const distance = Math.hypot((x - target.x) * bounds.width, (y - target.y) * bounds.height);
        target.strength = Math.max(0, 1 - distance / 180);
    }, { passive: true });
    intro.addEventListener('pointerleave', () => {
        target.strength = 0;
    });

    new ResizeObserver(([entry]) => {
        ({ width, height } = entry.contentRect);
        const scale = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);
        context.setTransform(scale, 0, 0, scale, 0, 0);
        if (reducedMotion.matches) draw(0, 0);
        else draw(phase);
    }).observe(canvas);

    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        updatePlayback();
    }).observe(canvas);
    document.addEventListener('visibilitychange', updatePlayback);
    reducedMotion.addEventListener('change', updatePlayback);
}
