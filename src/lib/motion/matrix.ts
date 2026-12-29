import { browser } from '$app/environment';
import gsap from 'gsap';

const GLYPHS = '01█▓▒░/\\-_[]#+=*';

export function prefersReducedMotion(): boolean {
	if (!browser) return true;
	return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Decodes an element's text content from monospace matrix glyphs into `finalText`.
 * Always restores `finalText` on completion or kill so rapid navigation never leaves corrupted text.
 */
export function matrixDecode(
	el: HTMLElement,
	finalText: string,
	opts: { duration?: number; delay?: number } = {}
): gsap.core.Tween | null {
	if (!browser || prefersReducedMotion()) {
		el.textContent = finalText;
		return null;
	}

	const duration = opts.duration ?? Math.min(0.65, Math.max(0.28, finalText.length * 0.018));
	const delay = opts.delay ?? 0;
	const state = { progress: 0 };

	const tween = gsap.to(state, {
		progress: 1,
		duration,
		delay,
		ease: 'power2.out',
		onUpdate: () => {
			const revealed = Math.floor(state.progress * finalText.length);
			let out = '';
			for (let i = 0; i < finalText.length; i++) {
				const ch = finalText[i];
				if (ch === ' ' || ch === '\n' || ch === '—' || ch === '·') {
					out += ch;
				} else if (i < revealed) {
					out += ch;
				} else if (i < revealed + 5) {
					out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
				} else {
					out += GLYPHS[(i + Math.floor(state.progress * 23)) % 6];
				}
			}
			el.textContent = out;
		},
		onComplete: () => {
			el.textContent = finalText;
		},
		onInterrupt: () => {
			el.textContent = finalText;
		}
	});

	return tween;
}

/**
 * Animates a section stage using hybrid GSAP architectural clip-path slices,
 * hairline draws, and matrix glyph decode. Returns a cleanup function that kills
 * every active tween and guarantees final text integrity.
 */
export function animateStageEnter(container: HTMLElement): () => void {
	if (!browser || prefersReducedMotion()) {
		return () => {};
	}

	const activeTweens: gsap.core.Tween[] = [];
	const matrixEls = Array.from(container.querySelectorAll<HTMLElement>('[data-matrix]'));
	const originals = new Map<HTMLElement, string>();

	for (const el of matrixEls) {
		const raw = el.dataset.matrixText ?? el.textContent ?? '';
		el.dataset.matrixText = raw;
		originals.set(el, raw);
	}

	const ctx = gsap.context(() => {
		const slices = container.querySelectorAll<HTMLElement>('[data-slice]');
		if (slices.length > 0) {
			gsap.fromTo(
				slices,
				{
					clipPath: 'inset(0 100% 0 0)',
					opacity: 0.25,
					x: -8
				},
				{
					clipPath: 'inset(0 0% 0 0)',
					opacity: 1,
					x: 0,
					duration: 0.48,
					stagger: 0.055,
					ease: 'power3.out',
					clearProps: 'clipPath,transform,opacity'
				}
			);
		}

		const hairlines = container.querySelectorAll<HTMLElement>('[data-hairline]');
		if (hairlines.length > 0) {
			gsap.fromTo(
				hairlines,
				{ scaleX: 0, transformOrigin: 'left center' },
				{
					scaleX: 1,
					duration: 0.42,
					stagger: 0.04,
					ease: 'power2.out',
					clearProps: 'transform'
				}
			);
		}

		const rises = container.querySelectorAll<HTMLElement>('[data-rise]');
		if (rises.length > 0) {
			gsap.fromTo(
				rises,
				{ opacity: 0, y: 10 },
				{
					opacity: 1,
					y: 0,
					duration: 0.36,
					stagger: 0.045,
					ease: 'power2.out',
					clearProps: 'transform,opacity'
				}
			);
		}
	}, container);

	matrixEls.forEach((el, idx) => {
		const finalText = originals.get(el) ?? '';
		if (!finalText.trim()) return;
		const tween = matrixDecode(el, finalText, {
			duration: idx === 0 ? 0.42 : 0.48,
			delay: Math.min(0.24, idx * 0.045)
		});
		if (tween) activeTweens.push(tween);
	});

	return () => {
		ctx.revert();
		for (const tween of activeTweens) {
			tween.kill();
		}
		for (const [el, text] of originals.entries()) {
			el.textContent = text;
		}
	};
}
