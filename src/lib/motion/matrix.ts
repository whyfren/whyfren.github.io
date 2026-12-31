import { browser } from '$app/environment';
import gsap from 'gsap';

const MONO_GLYPHS = '01█▓▒░/\\-_[]#+=*';
const DISPLAY_GLYPHS = '01/\\-_+=*:;^~';

if (browser) {
	gsap.config({ force3D: true, nullTargetWarn: false });
}

export function prefersReducedMotion(): boolean {
	if (!browser) return true;
	return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isLowEndDevice(): boolean {
	if (!browser) return false;
	if (window.innerWidth < 768) return true;
	const nav = navigator as Navigator & {
		deviceMemory?: number;
		connection?: { saveData?: boolean };
	};
	if (typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 4) return true;
	if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 4) return true;
	if (nav.connection?.saveData === true) return true;
	return false;
}

function isMonoElement(el: HTMLElement): boolean {
	if (el.classList.contains('font-mono') || el.tagName === 'SPAN') return true;
	return getComputedStyle(el).fontFamily.toLowerCase().includes('mono');
}

function isNearViewport(el: HTMLElement, topPad: number, bottomPad: number): boolean {
	const r = el.getBoundingClientRect();
	return r.bottom >= -topPad && r.top <= window.innerHeight + bottomPad;
}

/**
 * Decodes an element's text content from glyphs into `finalText`.
 * Throttles DOM mutations and always restores `finalText` on completion or kill.
 */
export function matrixDecode(
	el: HTMLElement,
	finalText: string,
	opts: { duration?: number; delay?: number; glyphs?: string; throttleMs?: number } = {}
): gsap.core.Tween | null {
	if (!browser || prefersReducedMotion()) {
		el.textContent = finalText;
		return null;
	}

	const glyphs = opts.glyphs ?? (isMonoElement(el) ? MONO_GLYPHS : DISPLAY_GLYPHS);
	const throttleMs = opts.throttleMs ?? (isLowEndDevice() ? 56 : 38);
	const duration = opts.duration ?? Math.min(1.25, Math.max(0.72, finalText.length * 0.032));
	const delay = opts.delay ?? 0;
	const state = { progress: 0 };
	let lastPaintTs = -Infinity;

	const tween = gsap.to(state, {
		progress: 1,
		duration,
		delay,
		ease: 'power2.out',
		onUpdate: () => {
			const now = performance.now();
			if (state.progress < 1 && now - lastPaintTs < throttleMs) return;
			lastPaintTs = now;

			const revealed = Math.floor(state.progress * finalText.length);
			let out = '';
			for (let i = 0; i < finalText.length; i++) {
				const ch = finalText[i];
				if (ch === ' ' || ch === '\n' || ch === '·') {
					out += ch;
				} else if (i < revealed) {
					out += ch;
				} else if (i < revealed + 5) {
					out += glyphs[Math.floor(Math.random() * glyphs.length)];
				} else {
					out += glyphs[(i + Math.floor(state.progress * 23)) % Math.min(6, glyphs.length)];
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
 * Animates a section stage in strict chronological DOM order.
 * Locks matrix heading heights to prevent line-wrap reflow flicker and switches to
 * GPU-compositor-only transforms on mobile / low-end devices.
 */
export function animateStageEnter(
	container: HTMLElement,
	opts: { compact?: boolean } = {}
): () => void {
	if (!browser || prefersReducedMotion()) {
		return () => {};
	}

	const lowEnd = isLowEndDevice();
	const pace = opts.compact ? 0.72 : 1;
	const activeTweens: gsap.core.Tween[] = [];
	const originals = new Map<HTMLElement, string>();
	const lockedHeights: HTMLElement[] = [];

	const sectionEl = container.querySelector<HTMLElement>('section');
	const allOrdered = Array.from(
		container.querySelectorAll<HTMLElement>('[data-matrix], [data-hairline], [data-rise], [data-slice]')
	).filter((el) => !el.closest('[hidden]'));

	const ordered = lowEnd
		? allOrdered.filter((el) => el.getBoundingClientRect().top <= window.innerHeight + 120)
		: allOrdered;
	const density = ordered.length > 9 ? 0.86 : 1;

	for (const el of ordered) {
		if (el.hasAttribute('data-matrix')) {
			const raw = el.dataset.matrixText ?? el.textContent ?? '';
			el.dataset.matrixText = raw;
			originals.set(el, raw);

			const h = el.offsetHeight;
			if (h > 0) {
				el.style.minHeight = `${h}px`;
				lockedHeights.push(el);
			}
		}
	}

	const ctx = gsap.context(() => {
		if (sectionEl) {
			gsap.set(sectionEl, { opacity: 0 });
			gsap.to(sectionEl, {
				opacity: 1,
				duration: 0.22,
				delay: 0,
				ease: 'power2.out',
				clearProps: 'opacity'
			});
		}

		let cursor = 0;

		for (const el of ordered) {
			const customStep = el.dataset.seqStep ? Number(el.dataset.seqStep) : undefined;
			let step = 0.18;

			if (el.hasAttribute('data-matrix')) {
				const finalText = originals.get(el) ?? '';
				if (!finalText.trim()) continue;
				const isShort = finalText.trim().length <= 24;
				const duration = (isShort ? 0.78 : 1.28) * pace;
				step = isShort ? 0.18 : 0.34;
				const glyphs = isMonoElement(el) ? MONO_GLYPHS : DISPLAY_GLYPHS;

				gsap.set(el, { opacity: 0, willChange: 'opacity' });
				gsap.to(el, {
					opacity: 1,
					duration: 0.26,
					delay: cursor,
					ease: 'power2.out',
					clearProps: 'opacity,willChange'
				});

				const tween = matrixDecode(el, finalText, {
					duration,
					delay: cursor,
					glyphs,
					throttleMs: lowEnd ? 56 : 38
				});
				if (tween) {
					tween.eventCallback('onComplete', () => {
						el.textContent = finalText;
						el.style.removeProperty('min-height');
					});
					activeTweens.push(tween);
				}
			} else if (el.hasAttribute('data-hairline')) {
				gsap.set(el, { scaleX: 0, transformOrigin: 'left center', willChange: 'transform' });
				gsap.to(el, {
					scaleX: 1,
					duration: 0.76 * pace,
					delay: cursor,
					ease: 'power3.out',
					clearProps: 'transform,willChange'
				});
				step = 0.11;
			} else if (el.hasAttribute('data-rise')) {
				gsap.set(el, { opacity: 0, y: lowEnd ? 18 : 22, willChange: 'transform, opacity' });
				gsap.to(el, {
					opacity: 1,
					y: 0,
					duration: 0.78 * pace,
					delay: cursor,
					ease: 'power3.out',
					clearProps: 'transform,opacity,willChange'
				});
				step = 0.20;
			} else if (el.hasAttribute('data-slice')) {
				if (lowEnd) {
					gsap.set(el, {
						opacity: 0,
						x: -16,
						y: 8,
						willChange: 'transform, opacity'
					});
					gsap.to(el, {
						opacity: 1,
						x: 0,
						y: 0,
						duration: 0.76 * pace,
						delay: cursor,
						ease: 'power3.out',
						clearProps: 'transform,opacity,willChange'
					});
				} else {
					gsap.set(el, {
						clipPath: 'inset(0 100% 0 0)',
						opacity: 0.04,
						x: -20
					});
					gsap.to(el, {
						clipPath: 'inset(0 0% 0 0)',
						opacity: 1,
						x: 0,
						duration: 0.94 * pace,
						delay: cursor,
						ease: 'power3.out',
						clearProps: 'clipPath,transform,opacity'
					});
				}
				step = 0.21;
			}

			cursor += (customStep !== undefined && Number.isFinite(customStep) ? customStep : step * density) * pace;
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
			el.style.removeProperty('will-change');
		}
		for (const el of lockedHeights) {
			el.style.removeProperty('min-height');
		}
	};
}

/**
 * Plays a short shake-and-collapse ("geter runtuh") exit transition on the outgoing
 * section before swapping to the incoming section. Culls offscreen elements and uses
 * GPU-only transforms on mobile / low-end devices.
 */
export function animateStageExit(
	container: HTMLElement,
	opts: { onComplete?: () => void } = {}
): () => void {
	if (!browser || prefersReducedMotion()) {
		opts.onComplete?.();
		return () => {};
	}

	const lowEnd = isLowEndDevice();
	const sectionEl = container.querySelector<HTMLElement>('section');
	const rawBlocks = Array.from(
		container.querySelectorAll<HTMLElement>('[data-slice], [data-rise], [data-matrix], [data-hairline]')
	).filter((el) => !el.closest('[hidden]') && isNearViewport(el, 40, 40));

	const blocks = rawBlocks.filter(
		(el) => !rawBlocks.some((other) => other !== el && other.contains(el))
	);

	const matrixEls = Array.from(container.querySelectorAll<HTMLElement>('[data-matrix]')).filter(
		(el) => !el.closest('[hidden]') && isNearViewport(el, 40, 40)
	);
	const originals = new Map<HTMLElement, string>();
	const matrixGlyphs = new Map<HTMLElement, string>();
	const lockedHeights: HTMLElement[] = [];

	for (const el of matrixEls) {
		originals.set(el, el.dataset.matrixText ?? el.textContent ?? '');
		matrixGlyphs.set(el, isMonoElement(el) ? MONO_GLYPHS : DISPLAY_GLYPHS);
		const h = el.offsetHeight;
		if (h > 0) {
			el.style.minHeight = `${h}px`;
			lockedHeights.push(el);
		}
	}

	let finished = false;
	const glitchState = { p: 0 };
	const throttleMs = lowEnd ? 52 : 36;
	let lastGlitchTs = -Infinity;
	let glitchTween: gsap.core.Tween | undefined;
	let tl: gsap.core.Timeline | undefined;

	const ctx = gsap.context(() => {
		tl = gsap.timeline({
			onComplete: () => {
				finished = true;
				opts.onComplete?.();
			}
		});

		// Beat 1: smooth oscillating tremor on the outgoing section frame (0.00s - 0.24s).
		if (sectionEl) {
			if (lowEnd) {
				tl.to(sectionEl, { x: -4.5, y: 1, duration: 0.04, ease: 'sine.inOut' }, 0)
					.to(sectionEl, { x: 5.5, y: -2, duration: 0.04, ease: 'sine.inOut' }, 0.04)
					.to(sectionEl, { x: -5.5, y: 2, duration: 0.04, ease: 'sine.inOut' }, 0.08)
					.to(sectionEl, { x: 4, y: -1.5, duration: 0.04, ease: 'sine.inOut' }, 0.12)
					.to(sectionEl, { x: -2.5, y: 1, duration: 0.04, ease: 'sine.inOut' }, 0.16)
					.to(sectionEl, { x: 0, y: 0, duration: 0.04, ease: 'sine.inOut' }, 0.20);
			} else {
				tl.to(sectionEl, { x: -4.5, y: 1, skewX: -0.7, duration: 0.04, ease: 'sine.inOut' }, 0)
					.to(sectionEl, { x: 5.5, y: -2, skewX: 0.8, duration: 0.04, ease: 'sine.inOut' }, 0.04)
					.to(sectionEl, { x: -5.5, y: 2, skewX: -0.6, duration: 0.04, ease: 'sine.inOut' }, 0.08)
					.to(sectionEl, { x: 4, y: -1.5, skewX: 0.5, duration: 0.04, ease: 'sine.inOut' }, 0.12)
					.to(sectionEl, { x: -2.5, y: 1, skewX: -0.25, duration: 0.04, ease: 'sine.inOut' }, 0.16)
					.to(sectionEl, { x: 0, y: 0, skewX: 0, duration: 0.04, ease: 'sine.inOut' }, 0.20);
			}
		}

		// Fracture visible matrix headings into glyphs as the section shakes loose.
		if (matrixEls.length > 0) {
			glitchTween = gsap.to(glitchState, {
				p: 1,
				duration: lowEnd ? 0.30 : 0.34,
				ease: 'none',
				onUpdate: () => {
					const now = performance.now();
					if (glitchState.p < 1 && now - lastGlitchTs < throttleMs) return;
					lastGlitchTs = now;

					const corruptChance = 0.25 + glitchState.p * 0.4;
					for (const el of matrixEls) {
						const base = originals.get(el) ?? '';
						if (!base.trim()) continue;
						const glyphs = matrixGlyphs.get(el) ?? DISPLAY_GLYPHS;
						let out = '';
						for (let i = 0; i < base.length; i++) {
							const ch = base[i];
							if (ch === ' ' || ch === '\n' || ch === '·') {
								out += ch;
							} else if (Math.random() < corruptChance) {
								out += glyphs[Math.floor(Math.random() * glyphs.length)];
							} else {
								out += ch;
							}
						}
						el.textContent = out;
					}
				}
			});
		}

		// Beat 2 (0.10s - 0.32s): upward lift & outward kick with brief apex hang.
		// Beat 3 (0.30s - 0.88s): cascading bottom-up gravity scatter & tumble collapse.
		const bottomUp = [...blocks].reverse();
		const step = bottomUp.length > 1 ? Math.min(0.042, 0.22 / (bottomUp.length - 1)) : 0;

		bottomUp.forEach((el, i) => {
			const h1 = ((i * 37 + 13) % 100) / 100;
			const h2 = ((i * 73 + 29) % 100) / 100;
			const h3 = ((i * 53 + 17) % 100) / 100;
			const dir = i % 2 === 0 ? (h2 >= 0.35 ? 1 : -1) : h2 >= 0.35 ? -1 : 1;
			const dropDelay = 0.30 + i * step;

			gsap.set(el, { willChange: 'transform, opacity' });

			if (el.hasAttribute('data-hairline')) {
				tl!.to(
					el,
					{
						y: -5,
						duration: 0.18,
						ease: 'power2.out'
					},
					0.10
				);
				tl!.to(
					el,
					{
						y: (lowEnd ? 48 : 56) + h1 * 28,
						scaleX: 0.1,
						opacity: 0,
						duration: 0.36,
						ease: 'power2.in'
					},
					dropDelay
				);
			} else if (lowEnd) {
				tl!.to(
					el,
					{
						y: -(10 + h1 * 12),
						x: dir * (6 + h3 * 8),
						rotation: dir * (1.8 + h3 * 2.2),
						duration: 0.22,
						ease: 'power2.out'
					},
					0.10
				);
				tl!.to(
					el,
					{
						y: 120 + h1 * 80,
						x: dir * (22 + h3 * 26),
						rotation: dir * (6 + h3 * 9),
						opacity: 0,
						duration: 0.42 + h1 * 0.08,
						ease: 'power2.in'
					},
					dropDelay
				);
			} else {
				tl!.to(
					el,
					{
						y: -(10 + h1 * 12),
						x: dir * (6 + h3 * 8),
						rotation: dir * (1.8 + h3 * 2.2),
						duration: 0.22,
						ease: 'power2.out'
					},
					0.10
				);
				tl!.to(
					el,
					{
						y: 135 + h1 * 95,
						x: dir * (28 + h3 * 34),
						rotation: dir * (7 + h3 * 11),
						scaleY: 0.94,
						opacity: 0,
						duration: 0.44 + h1 * 0.08,
						ease: 'power2.in'
					},
					dropDelay
				);
			}
		});

		if (sectionEl) {
			tl.to(
				sectionEl,
				{
					opacity: 0,
					duration: 0.16,
					ease: 'power1.in'
				},
				0.72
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
		for (const el of blocks) {
			el.style.removeProperty('will-change');
		}
		for (const el of lockedHeights) {
			el.style.removeProperty('min-height');
		}
	};
}
