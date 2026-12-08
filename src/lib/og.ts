import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createElement, type ReactNode } from 'react';
import satori, { type Font } from 'satori';
import sharp from 'sharp';
import { t, type Locale } from '../i18n/ui';

const OG_WIDTH = 1200;
const OG_HEIGHT = 630;

async function renderOgImage(element: ReactNode, fonts: Font[]): Promise<Response> {
	const svg = await satori(element, { width: OG_WIDTH, height: OG_HEIGHT, fonts });
	const png = await sharp(Buffer.from(svg)).png().toBuffer();
	return new Response(new Uint8Array(png), {
		headers: { 'Content-Type': 'image/png' }
	});
}

// Resolved from the project root: import.meta.url points into the bundled
// output (.vercel/output), where node_modules and public/ do not exist.
const archivoBold = readFile(
	join(process.cwd(), 'node_modules/@fontsource/archivo/files/archivo-latin-800-normal.woff')
);
const jetbrainsMono = readFile(
	join(process.cwd(), 'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff')
);
const interRegular = readFile(
	join(process.cwd(), 'node_modules/@fontsource/inter/files/inter-latin-400-normal.woff')
);
// Satori embeds raster images most reliably as PNG, so the source .webp avatar
// is transcoded once at module load instead of embedded as-is.
const avatarDataUri = readFile(join(process.cwd(), 'public/me.webp'))
	.then((buf) => sharp(buf).resize(112, 112, { fit: 'cover' }).png().toBuffer())
	.then((png) => `data:image/png;base64,${png.toString('base64')}`);

// The brand name is not translated.
const HOME_TITLE = 'nondeterministic';

const bylineStyle = { fontFamily: 'JetBrains Mono', fontSize: 22, color: '#8A9099' };

function byline(lang: Locale, avatar: string) {
	return createElement(
		'div',
		{ style: { display: 'flex', alignItems: 'center', gap: 14 } },
		createElement('div', { style: bylineStyle }, t(lang, 'og.by')),
		createElement('img', {
			src: avatar,
			width: 56,
			height: 56,
			style: { borderRadius: '50%', border: '2px solid #23282D' }
		})
	);
}

/** Card for a post, in the language of its title. */
export async function postOgImage(lang: Locale, title: string): Promise<Response> {
	const [archivoData, monoData, avatar] = await Promise.all([archivoBold, jetbrainsMono, avatarDataUri]);

	const element = createElement(
		'div',
		{
			style: {
				boxSizing: 'border-box',
				width: '100%',
				height: '100%',
				display: 'flex',
				flexDirection: 'column',
				justifyContent: 'space-between',
				backgroundColor: '#0E1012',
				padding: '64px'
			}
		},
		createElement(
			'div',
			{ style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
			createElement(
				'div',
				{ style: { fontFamily: 'JetBrains Mono', fontSize: 28, color: '#8A9099' } },
				'nondeterministic'
			),
			byline(lang, avatar)
		),
		createElement(
			'div',
			{
				style: {
					fontFamily: 'Archivo',
					fontWeight: 800,
					fontSize: 64,
					lineHeight: 1.15,
					color: '#E8E6E1'
				}
			},
			title
		),
		createElement('div', { style: { width: 56, height: 3, backgroundColor: '#5B7A99' } })
	);

	return renderOgImage(element, [
		{ name: 'Archivo', data: archivoData, weight: 800, style: 'normal' },
		{ name: 'JetBrains Mono', data: monoData, weight: 500, style: 'normal' }
	]);
}

/** Card for the home page. The tagline mirrors the page's own description. */
export async function homeOgImage(lang: Locale): Promise<Response> {
	const [archivoData, monoData, interData, avatar] = await Promise.all([
		archivoBold,
		jetbrainsMono,
		interRegular,
		avatarDataUri
	]);

	const element = createElement(
		'div',
		{
			style: {
				boxSizing: 'border-box',
				width: '100%',
				height: '100%',
				display: 'flex',
				flexDirection: 'column',
				justifyContent: 'space-between',
				backgroundColor: '#0E1012',
				padding: '64px'
			}
		},
		createElement(
			'div',
			{ style: { display: 'flex', justifyContent: 'flex-end', alignItems: 'center' } },
			byline(lang, avatar)
		),
		createElement(
			'div',
			{ style: { display: 'flex', flexDirection: 'column', gap: 24 } },
			createElement(
				'div',
				{
					style: {
						display: 'flex',
						fontFamily: 'Archivo',
						fontWeight: 800,
						fontSize: 72,
						lineHeight: 1,
						color: '#E8E6E1'
					}
				},
				HOME_TITLE,
				createElement('span', { style: { color: '#5B7A99' } }, '.')
			),
			createElement(
				'div',
				{
					style: {
						fontFamily: 'Inter',
						fontSize: 28,
						lineHeight: 1.5,
						color: '#8A9099',
						maxWidth: 820
					}
				},
				t(lang, 'home.description')
			)
		),
		createElement('div', { style: { width: 56, height: 3, backgroundColor: '#5B7A99' } })
	);

	return renderOgImage(element, [
		{ name: 'Archivo', data: archivoData, weight: 800, style: 'normal' },
		{ name: 'JetBrains Mono', data: monoData, weight: 500, style: 'normal' },
		{ name: 'Inter', data: interData, weight: 400, style: 'normal' }
	]);
}
