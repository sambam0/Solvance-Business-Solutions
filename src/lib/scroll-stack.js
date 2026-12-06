/** Scroll-driven sticky stack. Uses native scrolling (including Lenis), never intercepts input. */
export function mountScrollStack(root, headerSelector) {
    const cards = [...root.querySelectorAll('[data-stack-item]')];
    if (!cards.length)
        return () => { };
    const header = document.querySelector(headerSelector);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let disposed = false;
    let top = 84;
    const clamp = (n) => Math.max(0, Math.min(1, n));
    const saved = cards.map(card => ({
        card,
        motion: card.querySelector('[data-stack-motion]'),
        content: card.querySelector('[data-stack-content]'),
        shade: card.querySelector('[data-stack-shade]'),
    }));
    function paint() {
        frame = 0;
        const rect = root.getBoundingClientRect();
        const distance = rect.height - innerHeight + top;
        const progress = distance > 0 ? clamp((top - rect.top) / distance) : 0;
        saved.forEach(({ motion, shade }, i) => {
            const t = reduced.matches || root.dataset.stackStatic === 'true' || i === cards.length - 1
                ? 0 : clamp(progress * (cards.length - 1) - i);
            motion.style.transform = `scale(${1 - .08 * t})`;
            shade.style.opacity = String(.55 * t);
        });
    }
    function schedule() { if (!frame && !disposed)
        frame = requestAnimationFrame(paint); }
    function measure() {
        top = Math.ceil((header?.getBoundingClientRect().bottom ?? 72) + 12);
        const height = Math.ceil(Math.max(...saved.map(({ content }) => content.offsetHeight)));
        root.style.setProperty('--scroll-stack-top', `${top}px`);
        root.style.setProperty('--scroll-stack-height', `${height}px`);
        // Disable pinning if the complete card can't be read in the available viewport.
        root.dataset.stackStatic = String(top + height + 8 + (cards.length - 1) * 14 + 32 > innerHeight);
        schedule();
    }
    saved.forEach(({ card }, i) => card.style.setProperty('--scroll-stack-step', `${8 + i * 14}px`));
    const observer = new ResizeObserver(measure);
    saved.forEach(({ content }) => observer.observe(content));
    if (header)
        observer.observe(header);
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', measure);
    reduced.addEventListener('change', schedule);
    document.fonts?.ready.then(() => { if (!disposed)
        measure(); });
    measure();
    return () => {
        disposed = true;
        cancelAnimationFrame(frame);
        observer.disconnect();
        removeEventListener('scroll', schedule);
        removeEventListener('resize', measure);
        reduced.removeEventListener('change', schedule);
        saved.forEach(({ motion, shade }) => { motion.style.removeProperty('transform'); shade.style.removeProperty('opacity'); });
    };
}
