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

	const duration = opts.duration ?? Math.min(1.25, Math.max(0.72, finalText.length * 0.032));
	const delay = opts.delay ?? 0;
	const state = { progress: 0 };

	const tween = gsap.to(state, {
		progress: 1,
		duration,
		delay,
		ease: 'power1.inOut',
		onUpdate: () => {
			const revealed = Math.floor(state.progress * finalText.length);
			let out = '';
			for (let i = 0; i < finalText.length; i++) {
				const ch = finalText[i];
				if (ch === ' ' || ch === '\n' || ch === '·') {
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
					opacity: 0.12,
					x: -14
				},
				{
					clipPath: 'inset(0 0% 0 0)',
					opacity: 1,
					x: 0,
					duration: 0.82,
					stagger: 0.11,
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
					duration: 0.72,
					stagger: 0.08,
					ease: 'power2.out',
					clearProps: 'transform'
				}
			);
		}

		const rises = container.querySelectorAll<HTMLElement>('[data-rise]');
		if (rises.length > 0) {
			gsap.fromTo(
				rises,
				{ opacity: 0, y: 16 },
				{
					opacity: 1,
					y: 0,
					duration: 0.68,
					stagger: 0.09,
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
			duration: idx === 0 ? 0.78 : 1.05,
			delay: Math.min(0.45, idx * 0.095)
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
