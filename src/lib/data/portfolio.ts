export type SectionId = 'profile' | 'work' | 'how' | 'beyond' | 'contact';

export type EngineeringTab = 'architecture' | 'decisions' | 'philosophy' | 'experiments';

export interface SectionMeta {
	id: SectionId;
	index: string;
	shortLabel: string;
	label: string;
	path: string;
	title: string;
}

export interface ProjectLink {
	label: string;
	href: string;
	kind: 'live' | 'repo' | 'crate' | 'docs';
}

export interface ProjectMetric {
	label: string;
	value: string;
}

export interface ProjectScreenshot {
	src: string;
	alt: string;
	caption: string;
}

export interface ProjectItem {
	id: 'diformat-id' | 'comp-rs' | 'oskadusi-election' | 'rustyman';
	cliAlias: string[];
	index: string;
	title: string;
	status: string;
	year: string;
	role: string;
	tagline: string;
	summary: string;
	problem: string;
	systemDesign: string[];
	stack: string[];
	metrics: ProjectMetric[];
	links: ProjectLink[];
	previewKind: 'diformat' | 'oskadusi' | 'screenshots';
	logo?: {
		light: string;
		dark?: string;
		alt: string;
		frameBg?: string;
	};
	screenshots?: ProjectScreenshot[];
	codeSnippet?: {
		filename: string;
		language: 'rust' | 'ts' | 'bash';
		code: string;
	};
}

export interface AdrItem {
	id: string;
	project: string;
	title: string;
	decision: string;
	rejected: string;
	rationale: string;
	impact: string;
}

export interface PhilosophyItem {
	index: string;
	title: string;
	statement: string;
	proof: string;
}

export interface ExperimentItem {
	id: string;
	title: string;
	repo: string;
	href: string;
	stack: string[];
	summary: string;
	takeaway: string;
	code?: {
		filename: string;
		language: 'rust' | 'ts' | 'bash';
		code: string;
	};
}

export type BeyondCategory = 'ALL' | 'COMPETITION' | 'LEADERSHIP' | 'COMMUNITY';

export interface BeyondItem {
	id: string;
	title: string;
	org: string;
	category: Exclude<BeyondCategory, 'ALL'>;
	period: string;
	highlight: string;
	summary: string;
	credentials?: string[];
	href?: string;
}

export interface ContactItem {
	id: string;
	label: string;
	handle: string;
	href: string;
	note: string;
	copyValue?: string;
	isPlaceholder?: boolean;
}

export const SECTIONS: SectionMeta[] = [
	{
		id: 'profile',
		index: '01',
		shortLabel: 'profile',
		label: 'Profile',
		path: '~/profile',
		title: '01 / Profile'
	},
	{
		id: 'work',
		index: '02',
		shortLabel: 'work',
		label: 'Selected Work',
		path: '~/work',
		title: '02 / Selected Work'
	},
	{
		id: 'how',
		index: '03',
		shortLabel: 'how-it-works',
		label: 'How It Works',
		path: '~/how-it-works',
		title: '03 / How It Works'
	},
	{
		id: 'beyond',
		index: '04',
		shortLabel: 'beyond',
		label: 'Beyond the Screen',
		path: '~/beyond',
		title: '04 / Beyond the Screen'
	},
	{
		id: 'contact',
		index: '05',
		shortLabel: 'contact',
		label: 'Contact',
		path: '~/contact',
		title: '05 / Contact'
	}
];

export const PROFILE = {
	name: 'Frentis Radytia Pratama',
	shortName: 'Frentis',
	handle: '@whyfren',
	headline: 'I turn complex ideas into working systems.',
	role: 'Systems & Software Engineer · RPL Student',
	school: 'SMKN 2 Kota Bekasi',
	location: 'Bekasi, Indonesia',
	timezone: 'WIB (UTC+7)',
	status: 'Open to collaborate',
	bio: 'I build offline-first Rust tools, AI-assisted OOXML document pipelines, high-throughput Axum backends, and client-side web utilities. Less noise, more shipping systems that hold up with real users.',
	manifestCode: `// whyfren.rs
pub struct Engineer {
    pub name: &'static str,
    pub handle: &'static str,
    pub base: &'static str,
    pub focus: [&'static str; 4],
    pub shipped: [&'static str; 4],
}

const FRENTIS: Engineer = Engineer {
    name: "Frentis Radytia Pratama",
    handle: "@whyfren",
    base: "Bekasi, ID (SMKN 2 RPL)",
    focus: [
        "Rust + Axum backends",
        "Pure-Rust CLI & OOXML",
        "Svelte 5 + TS + Bun",
        "Godot 2D & WebAssembly",
    ],
    shipped: [
        "diformat.id",
        "comp.rs",
        "oskadusi-election",
        "rustyman",
    ],
};`,
	coreStack: ['Rust', 'Axum', 'Svelte 5', 'TypeScript', 'Bun', 'SQLite', 'WASM', 'Godot', 'ESP8266']
};

export const PROJECTS: ProjectItem[] = [
	{
		id: 'diformat-id',
		cliAlias: ['diformat', 'diformat.id', 'diformat-id'],
		index: '01',
		title: 'Diformat.id',
		status: 'Production · Live',
		year: '2026',
		role: 'System Architect & Builder',
		tagline: 'AI Agents + Human-in-the-Loop document engineering platform (Cobalt Fold V1.0).',
		summary:
			'Automates academic, internship (PKL/KKN), and organization (LPJ) report formatting directly into editable Pure-Rust OOXML .docx files, with zero fabricated facts.',
		problem:
			'Students and organizations lose nights fighting broken Word margins, manual dotted Tables of Contents, and mixed Roman/Arabic page numbering. Naive AI wrappers either wreck .docx XML or hallucinate missing numbers and dates.',
		systemDesign: [
			'7-stage execution pipeline with 4 mandatory Human-in-the-Loop approval gates (Quote → Outline Lock → QA Audit → Final ACC).',
			'Pure-Rust OOXML engine (docx_engine.rs) computing exact cm-to-twips margins (4-4-3-3 cm on A4/F4), native Heading styles, auto-updatable Word Field TOC, and Section Breaks separating Roman (i, ii) from Arabic (1, 2) page numbers.',
			'Strict Zero-Fabrication policy: missing field facts are tagged with [PERLU KONFIRMASI KLIEN] instead of invented content.',
			'Non-PII public order tracking via DF-YYMMDD-XXXX lookup codes so document contents and identities stay off public endpoints.'
		],
		stack: ['Rust', 'Svelte', 'OOXML', 'AI Agents', 'quick-xml', 'zip'],
		metrics: [
			{ label: 'Pipeline', value: '7 Stages / 4 Gates' },
			{ label: 'Engine', value: 'Pure-Rust OOXML' },
			{ label: 'Fabrication', value: '0% Policy' }
		],
		links: [
			{ label: 'Live Site', href: 'https://diformat.id', kind: 'live' },
			{ label: 'Design System', href: 'https://design.diformat.id', kind: 'docs' },
			{ label: 'GitHub Org', href: 'https://github.com/diformat', kind: 'repo' }
		],
		previewKind: 'diformat',
		logo: {
			light: '/images/diformat-logo-mark.svg',
			dark: '/images/diformat-logo-mark-dark.svg',
			alt: 'Diformat.id logo'
		}
	},
	{
		id: 'comp-rs',
		cliAlias: ['comp.rs', 'comp-rs', 'comprs'],
		index: '02',
		title: 'comp.rs',
		status: 'Published · crates.io v0.5.1',
		year: '2026',
		role: 'Creator & Maintainer',
		tagline: '100% pure-Rust offline image analyzer & compressor: CLI, native GUI, and crate.',
		summary:
			'Scans directories recursively and compresses PNG, JPEG, and WebP assets in parallel across CPU cores with zero external binaries and zero cloud uploads.',
		problem:
			'Most local compression workflows require installing ffmpeg/ImageMagick, rely on flaky scripts, or send private assets to third-party servers. Worse, naive re-encoding sometimes makes small files larger.',
		systemDesign: [
			'Zero external runtime dependencies: bundles oxipng, image, and oxideav_webp directly inside one cross-platform Rust binary (Windows, Linux, macOS).',
			'Multi-core parallel batch pipeline powered by rayon (files.par_iter()) supporting recursive directory scanning and drag-and-drop selection.',
			'Safety Net invariant: verifies output byte size against source size so compression never inflates a file.',
			'Ships three interfaces from one core crate: CLI (comp-rs scan), desktop GUI, and documented Rust library on docs.rs.'
		],
		stack: ['Rust', 'rayon', 'oxipng', 'oxideav_webp', 'CLI / GUI', 'crates.io'],
		metrics: [
			{ label: 'Benchmark', value: '863MB → 150MB' },
			{ label: 'Batch', value: '214 Images / ~109s' },
			{ label: 'Reduction', value: '-82.6% Size' }
		],
		links: [
			{ label: 'GitHub', href: 'https://github.com/whyfren/comp.rs', kind: 'repo' },
			{ label: 'crates.io', href: 'https://crates.io/crates/comp-rs', kind: 'crate' },
			{ label: 'docs.rs', href: 'https://docs.rs/comp-rs/latest/comp_rs/', kind: 'docs' }
		],
		previewKind: 'screenshots',
		logo: {
			light: '/images/comp-rs-logo.png',
			alt: 'comp.rs logo',
			frameBg: '#141418'
		},
		screenshots: [
			{
				src: '/images/comp-rs-social.png',
				alt: 'comp.rs GitHub social preview showcasing 863MB to 150MB benchmark and eframe GUI',
				caption: 'Social Preview & Benchmark Overview'
			},
			{
				src: '/images/comp-rs-preview.png',
				alt: 'comp.rs desktop GUI preview screen showing image compression options',
				caption: 'GUI Preview & Compression Controls'
			},
			{
				src: '/images/comp-rs-main.png',
				alt: 'comp.rs desktop GUI main menu',
				caption: 'Main Menu & Folder Scanner'
			},
			{
				src: '/images/comp-rs-compressed.png',
				alt: 'comp.rs compressed output summary',
				caption: 'Post-Batch Benchmark Results'
			}
		]
	},
	{
		id: 'oskadusi-election',
		cliAlias: ['oskadusi', 'oskadusi-election', 'election'],
		index: '03',
		title: 'Oskadusi Election',
		status: 'Real App · Active Dev',
		year: '2026',
		role: 'Lead Backend & Systems Engineer',
		tagline: 'Blind-secrecy digital election engine built for ~2,500 real student voters.',
		summary:
			'Production student council election platform for SMKN 2 Kota Bekasi engineered so the backend itself cannot correlate voter identity with cast ballots.',
		problem:
			'School-wide digital elections hit two hard requirements simultaneously: survive burst traffic from ~2,500 real students voting during narrow class periods, and guarantee real ballot secrecy so even database administrators cannot see who voted for whom.',
		systemDesign: [
			'Decoupled two-phase blind voting flow: voter eligibility verification is separated from ballot submission so no relational join or audit log maps student identity to candidate choice.',
			'Backend engineered in Rust + Axum for predictable async concurrency, low memory overhead, and strong compile-time invariants under peak voting waves (~2,500 real voters).',
			'Frontend workspace standardized on Bun after checking real package-manager benchmarks for fastest install, dev, and build loops.',
			'Follows the official OSKADUSI org infrastructure also bootstrapped under github.com/whyfren/oskadusi.'
		],
		stack: ['Rust', 'Axum', 'Bun', 'TypeScript', 'Blind Ballot'],
		metrics: [
			{ label: 'Target Load', value: '~2,500 Voters' },
			{ label: 'Privacy', value: 'Blind Secrecy' },
			{ label: 'Runtime', value: 'Rust Axum + Bun' }
		],
		links: [
			{ label: 'Election Repo', href: 'https://github.com/oskadusi/election', kind: 'repo' },
			{ label: 'Design System', href: 'https://design.oskadusi.web.id', kind: 'docs' },
			{ label: 'OSKADUSI Org', href: 'https://github.com/oskadusi', kind: 'live' }
		],
		previewKind: 'oskadusi',
		logo: {
			light: '/images/logo-osis-smkn2.svg',
			alt: 'OSIS SMKN 2 Kota Bekasi logo'
		}
	},
	{
		id: 'rustyman',
		cliAlias: ['rustyman', 'rusty-man'],
		index: '04',
		title: 'RustyMan',
		status: 'Published · crates.io v0.2.0',
		year: '2026',
		role: 'Solo Developer',
		tagline: 'Horror-twist limited-FOV Pacman compiled from one Rust core to Terminal & WASM.',
		summary:
			'A single Rust game engine rendering both a native terminal TUI and a browser WebAssembly build, where players navigate darkness with limited sightlines and roaming ghosts.',
		problem:
			'Wanted to learn low-level systems portability by sharing core simulation logic across wildly different targets (raw terminal escape sequences and a browser canvas/DOM loop) without rewriting game rules twice.',
		systemDesign: [
			'Clean module separation (game, ghosts, maps, player, renderer, storage, ui) decoupled from target-specific I/O.',
			'Dual compilation targets: native CLI binary via crossterm published on crates.io (rustyman-game) and browser WebAssembly target via #[wasm_bindgen].',
			'Limited field-of-view fog algorithm creating tension until a power pellet temporarily restores full map visibility and flips ghosts vulnerable.'
		],
		stack: ['Rust', 'WebAssembly', 'wasm-bindgen', 'crossterm', 'HTML/CSS'],
		metrics: [
			{ label: 'Targets', value: 'TUI + WASM' },
			{ label: 'Core', value: '1 Rust Engine' },
			{ label: 'Registry', value: 'crates.io v0.2.0' }
		],
		links: [
			{ label: 'Play Web', href: 'https://whyfren.github.io/RustyMan/', kind: 'live' },
			{ label: 'GitHub', href: 'https://github.com/whyfren/RustyMan', kind: 'repo' },
			{ label: 'crates.io', href: 'https://crates.io/crates/rustyman-game', kind: 'crate' }
		],
		previewKind: 'screenshots',
		screenshots: [
			{
				src: '/images/rustyman-web.png',
				alt: 'RustyMan WebAssembly browser gameplay with limited field of view',
				caption: 'WebAssembly Browser Build'
			},
			{
				src: '/images/rustyman-terminal.png',
				alt: 'RustyMan native terminal TUI gameplay',
				caption: 'Native Terminal (crossterm) Build'
			}
		]
	}
];

export const ARCHITECTURE_SNIPPET = {
	filename: 'diformat/dashboard/backend/src/docx_engine.rs',
	language: 'rust' as const,
	code: `pub fn cm_to_twips(cm: f64) -> u32 {
    (cm.clamp(0.5, 10.0) * 566.929).round() as u32
}

fn paper_size_twips(paper: &str) -> (u32, u32) {
    match paper.trim().to_uppercase().as_str() {
        "LETTER" => (12240, 15840),
        "F4" | "FOLIO" => (12190, 18711),
        _ => (11906, 16838), // A4
    }
}

/// Extracts readable paragraph text directly from OOXML ZIP archive
pub fn extract_text_from_docx(bytes: &[u8]) -> Result<String, AppError> {
    let cursor = Cursor::new(bytes);
    let mut archive = ZipArchive::new(cursor)
        .map_err(|e| AppError::BadRequest(format!("Invalid .docx: {e}")))?;

    let mut xml_content = String::new();
    archive
        .by_name("word/document.xml")?
        .read_to_string(&mut xml_content)?;

    let mut reader = Reader::from_str(&xml_content);
    reader.config_mut().trim_text(false);
    // Walk <w:p>, <w:t>, <w:tab> events into clean paragraph buffers...
}`
};

export const COMP_RS_SNIPPET = {
	filename: 'whyfren/comp.rs/src/comp.rs',
	language: 'rust' as const,
	code: `/// Compresses a vector of selected files in parallel across CPU cores
pub fn comp_bulk(files: &Vec<SelectedFile>) -> Result<Vec<CompressedFile>, CompError> {
    files.par_iter().map(|file| comp(file)).collect()
}

pub fn comp(file: &SelectedFile) -> Result<CompressedFile, CompError> {
    let compressed = match file.mode {
        CompMode::AllToJpeg => jpeg_lossy(file)?,
        CompMode::AllToWebp => webp_lossy(file)?,
        CompMode::Default => match file.file_type {
            TypeFile::Png if file.comprs < 100 => png_lossless(file)?,
            TypeFile::Png => png_lossy(file)?,
            TypeFile::Jpeg => jpeg_lossy(file)?,
            TypeFile::Webp => webp_lossy(file)?,
        },
    };
    Ok(compressed)
}`
};

export const ADRS: AdrItem[] = [
	{
		id: 'ADR-01',
		project: 'Oskadusi Election',
		title: 'Rust + Axum & Blind Ballot Separation over Standard CRUD',
		decision:
			'Use Rust + Axum for the voting API, Bun for the JS toolchain, and decouple voter verification from ballot storage so the backend never knows who voted for whom.',
		rejected: 'Single-table Express/PHP CRUD storing (student_id, candidate_id) together.',
		rationale:
			'~2,500 real students voting inside school-hour bursts leaves zero room for lock contention or privacy leaks. Storing ballots unlinked from identity enforces secrecy architecturally instead of by promise.',
		impact: 'Predictable concurrency + real voter anonymity + fastest Bun dev/install loops.'
	},
	{
		id: 'ADR-02',
		project: 'comp.rs',
		title: '100% Pure Rust Codecs + Safety Net over External Binaries',
		decision:
			'Embed oxipng, image, and oxideav_webp with rayon parallelism inside one static binary and enforce a non-regression size check.',
		rejected: 'Shelling out to ffmpeg, ImageMagick, or a cloud compression API.',
		rationale:
			'External binaries break user onboarding across Windows/Linux/macOS, and cloud upload violates offline privacy. Pure Rust gives reproducible builds and zero network latency.',
		impact: '863MB → 150MB across 214 images in ~109s with zero external dependencies.'
	},
	{
		id: 'ADR-03',
		project: 'OSKADUSI Web',
		title: 'SQLite in WAL Mode over Managed Cloud Databases',
		decision:
			'Ship the official student council portal with better-sqlite3 running in Write-Ahead Logging (WAL) mode behind Express + Nginx.',
		rejected: 'Over-provisioned managed Postgres/serverless clusters with monthly bills.',
		rationale:
			'Student organizations change committees every year. A single-file WAL database gives concurrent reads, instant backups, zero billing surprises, and simple handoff.',
		impact: 'Zero recurring DB cost with fast reads and straightforward self-hosting.'
	}
];

export const PHILOSOPHY: PhilosophyItem[] = [
	{
		index: '01',
		title: 'Zero Fabrication Over Fake Polish',
		statement:
			'Never hide missing truth behind confident output. When data is missing, surface explicit markers instead of inventing facts.',
		proof: 'Diformat.id tags gaps with [PERLU KONFIRMASI KLIEN] and halts before unapproved outlines.'
	},
	{
		index: '02',
		title: 'Offline-First & Privacy by Default',
		statement:
			'Compute on the client or isolate sensitive state structurally whenever possible. The safest data is data you never collect.',
		proof: 'comp.rs, docs-scanner, and docx-template-editor run 100% locally; Oskadusi Election blinds ballot identity.'
	},
	{
		index: '03',
		title: 'Monochrome Signal Over Decoration',
		statement:
			'Strip away decorative color, fake glow, and filler chrome until typography, hierarchy, and real artifacts carry the screen.',
		proof: 'This portfolio locks chrome to grayscale, reserving color strictly for syntax and live project previews.'
	},
	{
		index: '04',
		title: 'Benchmark, Don’t Guess',
		statement:
			'Choose tools and algorithms from real measurements (file sizes, voter concurrency, install speed), not trend cycles.',
		proof: 'Bun selected on measured speed; comp.rs tracks exact 863MB → 150MB batch numbers; Axum sized for ~2,500 voters.'
	}
];

export const EXPERIMENTS: ExperimentItem[] = [
	{
		id: 'rustyman-wasm',
		title: 'Dual-Target Rust → TUI & WASM',
		repo: 'whyfren/RustyMan',
		href: 'https://github.com/whyfren/RustyMan',
		stack: ['Rust', 'wasm-bindgen', 'crossterm'],
		summary:
			'Exposes the exact same core simulation loop that drives the native terminal game to JavaScript via #[wasm_bindgen] so browser and CLI stay in lockstep.',
		takeaway: 'Isolating I/O early turns cross-platform builds into thin adapter layers.',
		code: {
			filename: 'whyfren/RustyMan/src/lib.rs',
			language: 'rust',
			code: `#![cfg(target_arch = "wasm32")]
use wasm_bindgen::prelude::*;
use crate::{game::Game, renderer::web_render};

#[wasm_bindgen]
pub struct WebGame {
    game: Game,
}

#[wasm_bindgen]
impl WebGame {
    #[wasm_bindgen(constructor)]
    pub fn new() -> WebGame {
        WebGame { game: Game::new() }
    }
    pub fn handle_input(&mut self, key: &str) {
        self.game.handle_input(key);
    }
    pub fn tick(&mut self) { self.game.tick(); }
    pub fn render_html(&self) -> String {
        web_render(&self.game.render())
    }
}`
		}
	},
	{
		id: 'docx-run-merger',
		title: 'OOXML <w:r> Run-Merging DOM Parser',
		repo: 'whyfren/docx-template-editor',
		href: 'https://github.com/whyfren/docx-template-editor',
		stack: ['TypeScript', 'OOXML', 'JSZip', 'DOM'],
		summary:
			'Microsoft Word silently splits {{placeholder}} across multiple XML <w:r> runs and injects zero-width characters. This client-side engine rebuilds each paragraph into a character map, matches across run boundaries, and preserves host <w:rPr> formatting.',
		takeaway: 'Also injects real DrawingML images into word/media/ and infers input types from key patterns.'
	},
	{
		id: 'clarias-iot',
		title: 'ESP8266 Catfish Pond Telemetry (Clarias)',
		repo: 'whyfren/aqua-hydro-grow',
		href: 'https://github.com/whyfren/aqua-hydro-grow',
		stack: ['ESP8266', 'NodeMCU', 'Arduino IDE', 'JavaScript'],
		summary:
			'Hardware-to-web prototype monitoring water temperature, pH, dissolved oxygen (DO), water level, and estimated fish biomass with live threshold alerts and PDF/QR export workflows.',
		takeaway: 'Built to solve real pond-management problems around local community aquaculture.'
	}
];

export const BEYOND_ITEMS: BeyondItem[] = [
	{
		id: 'haven-jakarta',
		title: 'Haven Jakarta Game Jam: 1st Place',
		org: 'Haven Jakarta',
		category: 'COMPETITION',
		period: 'Nov 2026',
		highlight: '1st Place',
		summary:
			'Took 1st place building a 2D game under jam deadlines in Godot / GDScript. Earned recognition and certification backed by GitHub, MIT, and AMD.',
		credentials: ['GitHub Certified', 'MIT Certified', 'AMD Certified'],
		href: 'https://github.com/whyfren/HavenJakarta'
	},
	{
		id: 'garuda-hacks',
		title: 'Garuda Hacks 7.0 Pre-University: 2nd Place',
		org: 'Garuda Hacks',
		category: 'COMPETITION',
		period: '2026',
		highlight: '2nd Place',
		summary:
			'Finished runner-up competing against pre-university builders by shipping a focused, working prototype under strict hackathon time limits.'
	},
	{
		id: 'oskadusi-lead',
		title: 'OSKADUSI (OSIS SMKN 2 Kota Bekasi): Tech Project Lead',
		org: 'SMKN 2 Kota Bekasi',
		category: 'LEADERSHIP',
		period: 'Ongoing',
		highlight: 'Lead Builder',
		summary:
			'Established the organization’s first GitHub org, shipped the official OSKADUSI web platform, and currently leading development of the ~2,500-voter blind-secrecy digital election engine.',
		credentials: ['First GitHub Org', 'Official Website', 'Digital Election'],
		href: 'https://github.com/whyfren/oskadusi'
	},
	{
		id: 'smp-osis',
		title: 'Student Council (OSIS) Leadership',
		org: 'Junior High School (SMP)',
		category: 'LEADERSHIP',
		period: 'SMP',
		highlight: 'OSIS Leader',
		summary:
			'Led student council initiatives and peer teams, balancing delegation, clear communication, and follow-through so school-wide programs stayed organized from plan to execution.'
	},
	{
		id: 'ftc-ncr',
		title: 'FTC / NCR: Founding Digital Infrastructure Contributor',
		org: 'NCR Robotics / FTC Track',
		category: 'COMMUNITY',
		period: '2026',
		highlight: '0 → 1 Setup',
		summary:
			'Not yet on the official FTC competition roster, but bootstrapped the team’s digital presence from scratch: created their first GitHub org, built the first NCR website, launched their YouTube channel with initial uploads, and supported early social media.',
		credentials: ['First GitHub Org', 'First NCR Website', 'First YouTube Launch']
	},
	{
		id: 'campfire-jakarta',
		title: 'Campfire Jakarta Game Jam',
		org: 'Campfire Jakarta',
		category: 'COMPETITION',
		period: 'Feb - Mar 2026',
		highlight: 'Shipped Game',
		summary:
			'Collaborated in a weekend game jam building Find Treasure in Godot 3.6.2, published directly to itch.io.',
		href: 'https://whyfren.itch.io/find-treasure'
	}
];

export const CONTACTS: ContactItem[] = [
	{
		id: 'email',
		label: 'Email',
		handle: 'frentisradytiapratama@gmail.com',
		href: 'mailto:frentisradytiapratama@gmail.com',
		note: 'Direct, fastest way to reach me',
		copyValue: 'frentisradytiapratama@gmail.com'
	},
	{
		id: 'github',
		label: 'GitHub',
		handle: 'github.com/whyfren',
		href: 'https://github.com/whyfren',
		note: 'Source code, Rust crates, experiments'
	},
	{
		id: 'crates',
		label: 'Crates.io',
		handle: 'crates.io/users/whyfren',
		href: 'https://crates.io/users/whyfren',
		note: 'Published packages (comp-rs, rustyman-game)'
	},
	{
		id: 'instagram',
		label: 'Instagram',
		handle: '@fren.tsx',
		href: 'https://instagram.com/fren.tsx',
		note: 'Visual updates & build logs'
	},
	{
		id: 'linkedin',
		label: 'LinkedIn',
		handle: 'Frentis Radytia Pratama',
		href: 'https://www.linkedin.com/in/frentis-radytia-pratama',
		note: 'Experience & professional profile'
	}
];
