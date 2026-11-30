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

const canvas = document.querySelector('.portfolio-network');
const context = canvas?.getContext('2d');

if (context) {
    const duration = 4600;
    const anchors = [
        [.08, .36], [.22, .19], [.29, .55], [.41, .33],
        [.52, .12], [.56, .71], [.69, .44], [.78, .23],
        [.85, .65], [.95, .38], [.74, .87], [.97, .84],
    ];
    const edges = [
        [0, 1], [0, 2], [1, 3], [2, 3], [2, 5], [3, 4], [3, 6],
        [4, 7], [5, 6], [5, 10], [6, 7], [6, 8], [7, 9], [8, 9],
        [8, 10], [8, 11], [9, 11],
    ];

    let width = 0;
    let height = 0;
    let visible = false;
    let elapsed = 0;
    let previous = null;
    let frame = 0;

    function draw(time) {
        const progress = time / duration;
        const movement = Math.sin(progress * Math.PI);
        const sway = Math.min(width, height) * .025 * movement;
        const positions = anchors.map(([x, y], index) => [
            x * width + Math.sin(progress * 5 + index) * sway,
            y * height + Math.cos(progress * 4 + index) * sway,
        ]);

        context.clearRect(0, 0, width, height);
        context.strokeStyle = 'rgba(75, 133, 209, .24)';
        context.lineWidth = 1;
        context.beginPath();
        for (const [from, to] of edges) {
            context.moveTo(...positions[from]);
            context.lineTo(...positions[to]);
        }
        context.stroke();

        const point = (x, y, radius, fill) => {
            context.fillStyle = fill;
            context.beginPath();
            context.arc(x, y, radius, 0, Math.PI * 2);
            context.fill();
        };
        positions.forEach(([x, y], index) => {
            point(x, y, index % 3 === 0 ? 2.6 : 1.7, 'rgba(54, 112, 195, .53)');
        });

        for (const [from, to, offset] of [[1, 3, 0], [6, 7, .32], [8, 10, .64]]) {
            const fraction = (progress + offset) % 1;
            const [x1, y1] = positions[from];
            const [x2, y2] = positions[to];
            const opacity = Math.sin(fraction * Math.PI) * movement;
            point(x1 + (x2 - x1) * fraction, y1 + (y2 - y1) * fraction, 2.4,
                `rgba(33, 98, 182, ${opacity})`);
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
