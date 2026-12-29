export type TokenKind =
	| 'kw'
	| 'str'
	| 'type'
	| 'fn'
	| 'num'
	| 'comment'
	| 'punct'
	| 'macro'
	| 'plain';

export interface Token {
	kind: TokenKind;
	value: string;
}

const RUST_KEYWORDS = new Set([
	'pub',
	'fn',
	'struct',
	'enum',
	'impl',
	'let',
	'mut',
	'const',
	'static',
	'use',
	'mod',
	'match',
	'if',
	'else',
	'for',
	'in',
	'while',
	'loop',
	'return',
	'as',
	'ref',
	'where',
	'async',
	'await',
	'true',
	'false',
	'self',
	'Self',
	'crate'
]);

const TS_KEYWORDS = new Set([
	'export',
	'import',
	'from',
	'const',
	'let',
	'function',
	'return',
	'async',
	'await',
	'type',
	'interface',
	'if',
	'else',
	'new',
	'true',
	'false',
	'null'
]);

const BASH_KEYWORDS = new Set(['bun', 'run', 'dev', 'cargo', 'install', 'cd', 'open', 'ls', 'git']);

/** Lightweight deterministic syntax tokenizer returning safe text spans (zero raw HTML injection). */
export function tokenizeCode(code: string, language: 'rust' | 'ts' | 'bash' = 'rust'): Token[] {
	const keywords =
		language === 'rust' ? RUST_KEYWORDS : language === 'ts' ? TS_KEYWORDS : BASH_KEYWORDS;
	const tokens: Token[] = [];
	let i = 0;

	while (i < code.length) {
		const rest = code.slice(i);

		// Line comment
		if ((language !== 'bash' && rest.startsWith('//')) || (language === 'bash' && rest.startsWith('#'))) {
			const end = code.indexOf('\n', i);
			const slice = end === -1 ? rest : code.slice(i, end);
			tokens.push({ kind: 'comment', value: slice });
			i += slice.length;
			continue;
		}

		// Rust attributes (#[...], #![...])
		if (language === 'rust' && (rest.startsWith('#[') || rest.startsWith('#!['))) {
			const closeIdx = code.indexOf(']', i);
			if (closeIdx !== -1) {
				const slice = code.slice(i, closeIdx + 1);
				tokens.push({ kind: 'macro', value: slice });
				i = closeIdx + 1;
				continue;
			}
		}

		// String literal
		if (code[i] === '"' || code[i] === "'") {
			const quote = code[i];
			// Rust lifetime guard (e.g. &'static)
			if (language === 'rust' && quote === "'" && /^'[a-zA-Z_]+(?!')/.test(rest)) {
				const m = rest.match(/^'[a-zA-Z_]+/)![0];
				tokens.push({ kind: 'type', value: m });
				i += m.length;
				continue;
			}
			let j = i + 1;
			while (j < code.length && code[j] !== quote) {
				if (code[j] === '\\') j++;
				j++;
			}
			const slice = code.slice(i, Math.min(j + 1, code.length));
			tokens.push({ kind: 'str', value: slice });
			i += slice.length;
			continue;
		}

		// Numbers
		const numMatch = rest.match(/^\b\d+(\.\d+)?\b/);
		if (numMatch && (i === 0 || !/[a-zA-Z0-9_]/.test(code[i - 1]))) {
			tokens.push({ kind: 'num', value: numMatch[0] });
			i += numMatch[0].length;
			continue;
		}

		// Identifiers / keywords / types / macros / functions
		const idMatch = rest.match(/^[a-zA-Z_][a-zA-Z0-9_]*/);
		if (idMatch) {
			const word = idMatch[0];
			const after = code[i + word.length];
			if (keywords.has(word)) {
				tokens.push({ kind: 'kw', value: word });
			} else if (language === 'rust' && after === '!') {
				tokens.push({ kind: 'macro', value: word + '!' });
				i += word.length + 1;
				continue;
			} else if (/^[A-Z]/.test(word)) {
				tokens.push({ kind: 'type', value: word });
			} else if (after === '(') {
				tokens.push({ kind: 'fn', value: word });
			} else {
				tokens.push({ kind: 'plain', value: word });
			}
			i += word.length;
			continue;
		}

		// Punctuation & operators
		if (/^[{}()[\].,;:<>+\-*/=&|!?]/.test(code[i])) {
			tokens.push({ kind: 'punct', value: code[i] });
			i++;
			continue;
		}

		// Whitespace / other
		const wsMatch = rest.match(/^\s+/);
		if (wsMatch) {
			tokens.push({ kind: 'plain', value: wsMatch[0] });
			i += wsMatch[0].length;
			continue;
		}

		tokens.push({ kind: 'plain', value: code[i] });
		i++;
	}

	return tokens;
}
