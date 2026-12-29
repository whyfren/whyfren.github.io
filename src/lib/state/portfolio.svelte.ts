import { browser } from '$app/environment';
import {
	PROJECTS,
	SECTIONS,
	type EngineeringTab,
	type ProjectItem,
	type SectionId
} from '$lib/data/portfolio';

export interface LogEntry {
	id: number;
	kind: 'cmd' | 'out' | 'sys' | 'err';
	text: string;
	time: string;
}

function nowStamp(): string {
	const d = new Date();
	return [d.getHours(), d.getMinutes(), d.getSeconds()]
		.map((n) => String(n).padStart(2, '0'))
		.join(':');
}

class PortfolioState {
	activeIndex = $state(0);
	selectedProjectId = $state<ProjectItem['id']>('diformat-id');
	sheetOpen = $state(false);
	engineeringTab = $state<EngineeringTab>('architecture');
	theme = $state<'dark' | 'light'>('dark');
	isBooting = $state(false);
	dockLogsOpen = $state(false);
	mobileTermOpen = $state(false);
	bootSeqId = $state(0);

	private logSeq = 1;
	logs = $state<LogEntry[]>([
		{ id: 0, kind: 'sys', text: 'bun v1.2.14 · svelte 5 · gsap ready', time: '00:00' }
	]);

	get activeSection() {
		return SECTIONS[this.activeIndex];
	}

	get selectedProject() {
		return PROJECTS.find((p) => p.id === this.selectedProjectId) ?? PROJECTS[0];
	}

	initTheme() {
		if (!browser) return;
		const isDark = document.documentElement.classList.contains('dark');
		this.theme = isDark ? 'dark' : 'light';
	}

	toggleTheme(log = true) {
		this.theme = this.theme === 'dark' ? 'light' : 'dark';
		if (browser) {
			document.documentElement.classList.toggle('dark', this.theme === 'dark');
			document
				.querySelector('meta[name="theme-color"]')
				?.setAttribute('content', this.theme === 'dark' ? '#09090b' : '#fafafa');
			try {
				localStorage.setItem('whyfren:theme', this.theme);
			} catch (_) {}
		}
		if (log) {
			this.pushLog('cmd', `theme ${this.theme}`);
			this.pushLog('out', `palette switched -> monochrome ${this.theme}`);
		}
	}

	pushLog(kind: LogEntry['kind'], text: string) {
		const next: LogEntry = { id: this.logSeq++, kind, text, time: nowStamp() };
		const trimmed = [...this.logs, next];
		this.logs = trimmed.length > 36 ? trimmed.slice(trimmed.length - 36) : trimmed;
	}

	clearLogs() {
		this.logs = [{ id: this.logSeq++, kind: 'sys', text: 'buffer cleared', time: nowStamp() }];
	}

	goTo(index: number, source: 'click' | 'key' | 'wheel' | 'cli' = 'click') {
		const clamped = Math.max(0, Math.min(SECTIONS.length - 1, index));
		if (clamped === this.activeIndex && source !== 'cli') return;
		this.activeIndex = clamped;
		const sec = SECTIONS[clamped];
		this.pushLog('cmd', `cd ./${sec.index}_${sec.shortLabel}`);
		this.pushLog('out', `rendered ${sec.title} [${source}]`);
	}

	goToId(id: SectionId, source: 'click' | 'key' | 'wheel' | 'cli' = 'click') {
		const idx = SECTIONS.findIndex((s) => s.id === id);
		if (idx >= 0) this.goTo(idx, source);
	}

	step(delta: number, source: 'wheel' | 'key' = 'wheel') {
		const next = this.activeIndex + delta;
		if (next < 0 || next >= SECTIONS.length) return;
		this.goTo(next, source);
	}

	selectProject(id: ProjectItem['id']) {
		this.selectedProjectId = id;
	}

	openProject(id: ProjectItem['id']) {
		this.selectedProjectId = id;
		if (this.activeIndex !== 1) {
			this.activeIndex = 1;
		}
		this.sheetOpen = true;
		const proj = PROJECTS.find((p) => p.id === id);
		this.pushLog('cmd', `open ${proj?.title.toLowerCase().replace(/\s+/g, '-') ?? id}`);
		this.pushLog('out', `sheet mounted -> ${proj?.title ?? id}`);
	}

	setEngineeringTab(tab: EngineeringTab, log = true) {
		this.engineeringTab = tab;
		if (log) {
			this.pushLog('cmd', `inspect --tab ${tab}`);
		}
	}

	startBoot(force = false) {
		if (!browser) return;
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (!force && (reduced || sessionStorage.getItem('whyfren:booted') === '1')) {
			delete document.documentElement.dataset.booting;
			this.isBooting = false;
			return;
		}
		document.documentElement.dataset.booting = '1';
		this.dockLogsOpen = false;
		this.mobileTermOpen = false;
		this.bootSeqId += 1;
		this.isBooting = true;
		if (force) {
			this.pushLog('cmd', 'replay');
		}
	}

	finishBoot() {
		if (browser) {
			delete document.documentElement.dataset.booting;
			try {
				sessionStorage.setItem('whyfren:booted', '1');
			} catch (_) {}
		}
		this.isBooting = false;
		this.pushLog('sys', 'bun run dev -> docked bottom bar');
	}

	async copyEmail() {
		if (!browser) return;
		try {
			await navigator.clipboard.writeText('frentisradytiapratama@gmail.com');
			this.pushLog('out', 'copied frentisradytiapratama@gmail.com');
		} catch (_) {
			this.pushLog('err', 'clipboard unavailable in this context');
		}
	}

	runCommand(raw: string) {
		const input = raw.trim();
		if (!input) return;
		this.pushLog('cmd', input);

		const lower = input.toLowerCase();
		const [cmd, ...args] = lower.split(/\s+/);
		const arg = args.join(' ');

		switch (cmd) {
			case 'help':
			case '?':
				this.dockLogsOpen = true;
				this.pushLog('out', 'cmds: help · ls · cd <01..05|name> · open <project>');
				this.pushLog('out', '      tab <arch|decisions|philosophy|exp> · whoami');
				this.pushLog('out', '      theme · replay · copy email · clear');
				break;

			case 'ls':
				this.dockLogsOpen = true;
				this.pushLog('out', '01_profile  02_work  03_how  04_beyond  05_contact');
				this.pushLog('out', 'work/: diformat.id  comp.rs  oskadusi  rustyman');
				break;

			case 'whoami':
				this.dockLogsOpen = true;
				this.pushLog('out', 'Frentis Radytia Pratama (@whyfren) · Bekasi, ID');
				this.pushLog('out', 'Rust · Axum · Svelte 5 · TypeScript · Bun · Godot');
				break;

			case 'clear':
				this.clearLogs();
				break;

			case 'theme':
				this.toggleTheme(false);
				this.pushLog('out', `palette -> monochrome ${this.theme}`);
				break;

			case 'replay':
				this.startBoot(true);
				break;

			case 'copy':
				if (!arg || arg === 'email') {
					void this.copyEmail();
					this.dockLogsOpen = true;
				} else {
					this.dockLogsOpen = true;
					this.pushLog('err', `unknown copy target: ${arg}`);
				}
				break;

			case 'cd': {
				const target = arg.replace(/^\.\//, '').replace(/\/$/, '');
				if (!target || target === '~' || target === '01' || target === '1' || target === 'profile') {
					this.goTo(0, 'cli');
				} else if (target === '02' || target === '2' || target === 'work' || target === 'projects') {
					this.goTo(1, 'cli');
				} else if (target === '03' || target === '3' || target === 'how' || target === 'how-it-works') {
					this.goTo(2, 'cli');
				} else if (target === '04' || target === '4' || target === 'beyond' || target === 'about') {
					this.goTo(3, 'cli');
				} else if (target === '05' || target === '5' || target === 'contact') {
					this.goTo(4, 'cli');
				} else {
					this.dockLogsOpen = true;
					this.pushLog('err', `cd: no such module '${arg}' (try ls)`);
				}
				break;
			}

			case 'open': {
				const normalized = arg.replace(/\.id$/, '-id');
				const match = PROJECTS.find(
					(p) =>
						p.id === normalized ||
						p.id === arg ||
						p.title.toLowerCase() === arg ||
						p.cliAlias.some((a) => a.toLowerCase() === arg)
				);
				if (match) {
					this.openProject(match.id);
				} else {
					this.dockLogsOpen = true;
					this.pushLog('err', `open: unknown project '${arg}' (diformat, comp.rs, oskadusi, rustyman)`);
				}
				break;
			}

			case 'tab': {
				this.goTo(2, 'cli');
				if (arg.startsWith('arch')) this.setEngineeringTab('architecture', false);
				else if (arg.startsWith('dec') || arg.startsWith('adr')) this.setEngineeringTab('decisions', false);
				else if (arg.startsWith('phil')) this.setEngineeringTab('philosophy', false);
				else if (arg.startsWith('exp')) this.setEngineeringTab('experiments', false);
				else {
					this.dockLogsOpen = true;
					this.pushLog('err', `tab: try arch | decisions | philosophy | exp`);
					break;
				}
				this.pushLog('out', `switched tab -> ${this.engineeringTab}`);
				break;
			}

			default: {
				const idx = SECTIONS.findIndex(
					(s) => s.index === cmd || s.index === `0${cmd}` || s.id === cmd || s.shortLabel === cmd
				);
				if (idx >= 0) {
					this.goTo(idx, 'cli');
				} else {
					this.dockLogsOpen = true;
					this.pushLog('err', `command not found: ${cmd} (type 'help')`);
				}
			}
		}
	}
}

export const portfolioState = new PortfolioState();
