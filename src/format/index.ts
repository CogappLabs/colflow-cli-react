import type { MetadataEntry } from '../client/index.ts'

export function tsToSeconds(ts: number | string | null): number | null {
	if (ts == null) return null
	const n = typeof ts === 'string' ? Number(ts) : ts
	if (!Number.isFinite(n)) return null
	return n > 1e12 ? Math.floor(n / 1000) : Math.floor(n)
}

export function timeAgo(ts: number | string | null): string {
	const secs = tsToSeconds(ts)
	if (secs == null) return '-'
	const diff = Math.floor(Date.now() / 1000) - secs
	const abs = Math.abs(diff)
	let span: string
	if (abs < 60) span = `${abs}s`
	else if (abs < 3600) span = `${Math.floor(abs / 60)}m`
	else if (abs < 86400) span = `${Math.floor(abs / 3600)}h`
	else span = `${Math.floor(abs / 86400)}d`
	return diff < 0 ? `in ${span}` : `${span} ago`
}

export function formatTimestamp(ts: number | string | null): string {
	const secs = tsToSeconds(ts)
	if (secs == null) return '-'
	return new Date(secs * 1000).toISOString().replace('T', ' ').slice(0, 19)
}

export function statusColour(status: string): 'green' | 'red' | 'yellow' | 'cyan' | 'gray' {
	switch (status) {
		case 'SUCCESS':
			return 'green'
		case 'FAILURE':
		case 'CANCELED':
			return 'red'
		case 'STARTED':
		case 'STARTING':
			return 'cyan'
		case 'QUEUED':
			return 'yellow'
		default:
			return 'gray'
	}
}

/** One metadata entry as `label: value`, multi-line values indented under the label. */
export function formatMetadataEntry(e: MetadataEntry, indent = ''): string {
	const block = (body: string) => `${indent}${e.label}:\n${body.replace(/^/gm, `${indent}  `)}`
	switch (e.__typename) {
		case 'TextMetadataEntry':
			return e.text?.includes('\n') ? block(e.text) : `${indent}${e.label}: ${e.text}`
		case 'MarkdownMetadataEntry':
			return block(e.mdStr ?? '')
		case 'JsonMetadataEntry':
			return block(prettyJson(e.jsonString ?? ''))
		case 'IntMetadataEntry':
			return `${indent}${e.label}: ${e.intValue}`
		case 'FloatMetadataEntry':
			return `${indent}${e.label}: ${e.floatValue}`
		case 'BoolMetadataEntry':
			return `${indent}${e.label}: ${e.boolValue}`
		case 'PathMetadataEntry':
			return `${indent}${e.label}: ${e.path}`
		case 'UrlMetadataEntry':
			return `${indent}${e.label}: ${e.url}`
		case 'TableMetadataEntry': {
			const cols = e.table?.schema.columns.map((c) => c.name).join(', ') ?? ''
			return block([`columns: ${cols}`, ...(e.table?.records ?? [])].join('\n'))
		}
		default:
			return `${indent}${e.label}: (${e.__typename})`
	}
}

function prettyJson(s: string): string {
	try {
		return JSON.stringify(JSON.parse(s), null, 2)
	} catch {
		return s
	}
}
