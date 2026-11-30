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
    const duration = 3000;

    let width = 0;
    let height = 0;
    let visible = false;
    let elapsed = 0;
    let previous = null;
    let frame = 0;

    function draw(time) {
        const movement = Math.sin(time / duration * Math.PI);
        const sampleCount = 90;
        const lineCount = 9;

        context.clearRect(0, 0, width, height);
        context.lineWidth = 1;
        for (let line = 0; line < lineCount; line++) {
            const offset = (line - (lineCount - 1) / 2) * height * .06;
            context.strokeStyle = `rgba(45, 63, 161, ${.23 + line * .031})`;
            context.beginPath();
            for (let step = 0; step <= sampleCount; step++) {
                const position = step / sampleCount;
                const x = 1 + position * (width - 2);
                const envelope = Math.sin(position * Math.PI);
                const phase = position * Math.PI * 3 + line * .18 + movement * .95;
                const y = height * .5 + offset + Math.sin(phase) * envelope * height * .25;
                if (step === 0) context.moveTo(x, y);
                else context.lineTo(x, y);
            }
            context.stroke();
        }
    }

    function animate(timestamp) {
        elapsed = Math.min(duration, elapsed + (previous === null ? 0 : timestamp - previous));
        previous = timestamp;
        draw(elapsed);
        frame = elapsed < duration ? requestAnimationFrame(animate) : 0;
    }

    function updatePlayback() {
        const shouldAnimate = visible && !document.hidden && !reducedMotion.matches && elapsed < duration;
        if (shouldAnimate && !frame) {
            previous = null;
            frame = requestAnimationFrame(animate);
        } else if (!shouldAnimate && frame) {
            cancelAnimationFrame(frame);
            frame = 0;
        }
        if (reducedMotion.matches) draw(0);
    }

    new ResizeObserver(([entry]) => {
        ({ width, height } = entry.contentRect);
        const scale = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);
        context.setTransform(scale, 0, 0, scale, 0, 0);
        draw(reducedMotion.matches ? 0 : elapsed);
    }).observe(canvas);

    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        updatePlayback();
    }).observe(canvas);
    document.addEventListener('visibilitychange', updatePlayback);
    reducedMotion.addEventListener('change', updatePlayback);
}
