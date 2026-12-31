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
 * hairline draws, rises, and matrix glyph decode in strict chronological DOM order.
 * Returns a cleanup function that kills every active tween and guarantees final text integrity.
 */
export function animateStageEnter(
	container: HTMLElement,
	opts: { compact?: boolean } = {}
): () => void {
	if (!browser || prefersReducedMotion()) {
		return () => {};
	}

	const pace = opts.compact ? 0.72 : 1;
	const activeTweens: gsap.core.Tween[] = [];
	const originals = new Map<HTMLElement, string>();

	const ordered = Array.from(
		container.querySelectorAll<HTMLElement>('[data-matrix], [data-hairline], [data-rise], [data-slice]')
	).filter((el) => !el.closest('[hidden]'));

	for (const el of ordered) {
		if (el.hasAttribute('data-matrix')) {
			const raw = el.dataset.matrixText ?? el.textContent ?? '';
			el.dataset.matrixText = raw;
			originals.set(el, raw);
		}
	}

	const ctx = gsap.context(() => {
		let cursor = 0;

		for (const el of ordered) {
			const customStep = el.dataset.seqStep ? Number(el.dataset.seqStep) : undefined;
			let step = 0.14;

			if (el.hasAttribute('data-matrix')) {
				const finalText = originals.get(el) ?? '';
				if (!finalText.trim()) continue;
				const isShort = finalText.trim().length <= 24;
				const duration = (isShort ? 0.56 : 0.94) * pace;
				step = isShort ? 0.14 : 0.26;

				gsap.set(el, { opacity: 0 });
				gsap.to(el, {
					opacity: 1,
					duration: 0.18,
					delay: cursor,
					ease: 'power1.out',
					clearProps: 'opacity'
				});

				const tween = matrixDecode(el, finalText, {
					duration,
					delay: cursor
				});
				if (tween) activeTweens.push(tween);
			} else if (el.hasAttribute('data-hairline')) {
				gsap.set(el, { scaleX: 0, transformOrigin: 'left center' });
				gsap.to(el, {
					scaleX: 1,
					duration: 0.54 * pace,
					delay: cursor,
					ease: 'power2.out',
					clearProps: 'transform'
				});
				step = 0.09;
			} else if (el.hasAttribute('data-rise')) {
				gsap.set(el, { opacity: 0, y: 18 });
				gsap.to(el, {
					opacity: 1,
					y: 0,
					duration: 0.58 * pace,
					delay: cursor,
					ease: 'power2.out',
					clearProps: 'transform,opacity'
				});
				step = 0.15;
			} else if (el.hasAttribute('data-slice')) {
				gsap.set(el, {
					clipPath: 'inset(0 100% 0 0)',
					opacity: 0.04,
					x: -16
				});
				gsap.to(el, {
					clipPath: 'inset(0 0% 0 0)',
					opacity: 1,
					x: 0,
					duration: 0.70 * pace,
					delay: cursor,
					ease: 'power3.out',
					clearProps: 'clipPath,transform,opacity'
				});
				step = 0.16;
			}

			cursor += (customStep !== undefined && Number.isFinite(customStep) ? customStep : step) * pace;
		}
	}, container);

	return () => {
		ctx.revert();
		for (const tween of activeTweens) {
			tween.kill();
		}
		for (const [el, text] of originals.entries()) {
			el.textContent = text;
			el.style.removeProperty('opacity');
		}
	};
}

/**
 * Plays a short shake-and-collapse ("geter runtuh") exit transition on the outgoing
 * section before swapping to the incoming section. Restores text safely if aborted.
 */
export function animateStageExit(
	container: HTMLElement,
	opts: { onComplete?: () => void } = {}
): () => void {
	if (!browser || prefersReducedMotion()) {
		opts.onComplete?.();
		return () => {};
	}

	const sectionEl = container.querySelector<HTMLElement>('section');
	const rawBlocks = Array.from(
		container.querySelectorAll<HTMLElement>('[data-slice], [data-rise], [data-matrix], [data-hairline]')
	).filter((el) => !el.closest('[hidden]'));

	const blocks = rawBlocks.filter(
		(el) => !rawBlocks.some((other) => other !== el && other.contains(el))
	);

	const matrixEls = Array.from(container.querySelectorAll<HTMLElement>('[data-matrix]')).filter(
		(el) => !el.closest('[hidden]')
	);
	const originals = new Map<HTMLElement, string>();
	for (const el of matrixEls) {
		originals.set(el, el.dataset.matrixText ?? el.textContent ?? '');
	}

	let finished = false;
	const glitchState = { p: 0 };
	let glitchTween: gsap.core.Tween | undefined;
	let tl: gsap.core.Timeline | undefined;

	const ctx = gsap.context(() => {
		tl = gsap.timeline({
			onComplete: () => {
				finished = true;
				opts.onComplete?.();
			}
		});

		// Phase 1: sharp tremor on the outgoing section frame.
		if (sectionEl) {
			tl.to(sectionEl, { x: -5, y: 1.5, skewX: -0.7, duration: 0.035, ease: 'none' }, 0)
				.to(sectionEl, { x: 6, y: -2, skewX: 0.8, duration: 0.035, ease: 'none' }, 0.035)
				.to(sectionEl, { x: -6, y: 2, skewX: -0.6, duration: 0.035, ease: 'none' }, 0.07)
				.to(sectionEl, { x: 4, y: -1.5, skewX: 0.5, duration: 0.035, ease: 'none' }, 0.105)
				.to(sectionEl, { x: -2, y: 1, skewX: 0, duration: 0.035, ease: 'none' }, 0.14);
		}

		// Slight decoupling jitter on individual blocks before they drop.
		blocks.forEach((el, idx) => {
			const h = ((idx * 53 + 17) % 100) / 100;
			const dir = idx % 2 === 0 ? 1 : -1;
			const jitterX = dir * (3 + h * 4);
			const jitterRot = dir * (0.8 + h * 0.8);
			tl!.to(
				el,
				{
					x: jitterX,
					rotation: jitterRot,
					duration: 0.13,
					ease: 'power1.inOut'
				},
				0.02
			);
		});

		// Fracture visible matrix headings into glyphs as the section shakes loose.
		if (matrixEls.length > 0) {
			glitchTween = gsap.to(glitchState, {
				p: 1,
				duration: 0.22,
				ease: 'none',
				onUpdate: () => {
					const corruptChance = 0.25 + glitchState.p * 0.4;
					for (const el of matrixEls) {
						const base = originals.get(el) ?? '';
						if (!base.trim()) continue;
						let out = '';
						for (let i = 0; i < base.length; i++) {
							const ch = base[i];
							if (ch === ' ' || ch === '\n' || ch === '·') {
								out += ch;
							} else if (Math.random() < corruptChance) {
								out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
							} else {
								out += ch;
							}
						}
						el.textContent = out;
					}
				}
			});
		}

		// Phase 2: bottom-up gravity collapse.
		const bottomUp = [...blocks].reverse();
		const step = bottomUp.length > 1 ? Math.min(0.022, 0.11 / (bottomUp.length - 1)) : 0;

		bottomUp.forEach((el, i) => {
			const delay = 0.16 + i * step;
			const h1 = ((i * 37 + 13) % 100) / 100;
			const h2 = ((i * 73 + 29) % 100) / 100;

			if (el.hasAttribute('data-hairline')) {
				tl!.to(
					el,
					{
						y: 42 + h1 * 28,
						scaleX: 0.12,
						opacity: 0,
						duration: 0.24,
						ease: 'power3.in'
					},
					delay
				);
			} else {
				tl!.to(
					el,
					{
						y: 100 + h1 * 90,
						x: (h2 - 0.5) * 44,
						rotation: (h2 - 0.5) * 14,
						scaleY: 0.92,
						opacity: 0,
						duration: 0.28 + h1 * 0.06,
						ease: 'power3.in'
					},
					delay
				);
			}
		});

		if (sectionEl) {
			tl.to(
				sectionEl,
				{
					opacity: 0,
					duration: 0.12,
					ease: 'power2.in'
				},
				0.38
			);
		}
	}, container);

	return () => {
		tl?.kill();
		glitchTween?.kill();
		ctx.revert();
		if (!finished) {
			for (const [el, text] of originals.entries()) {
				el.textContent = text;
			}
		}
	};
}

