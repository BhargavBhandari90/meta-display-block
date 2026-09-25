/**
 * Client-side SVG allowlist sanitizer.
 *
 * Mirrors the tag/attribute allowlist used by `buntywp_meta_display_sanitize_svg()`
 * in meta-display-block.php, so SVG markup pasted into the icon picker cannot
 * inject scripts or event handlers when previewed in the block editor via
 * `dangerouslySetInnerHTML`.
 */

const ALLOWED_TAGS = {
	svg: [
		'xmlns',
		'xmlns:xlink',
		'width',
		'height',
		'viewbox',
		'aria-hidden',
		'role',
		'focusable',
		'fill',
		'stroke',
		'stroke-width',
		'class',
		'style',
	],
	g: [ 'fill', 'stroke', 'stroke-width', 'transform', 'class', 'style' ],
	path: [
		'd',
		'fill',
		'stroke',
		'stroke-width',
		'transform',
		'class',
		'style',
	],
	circle: [
		'cx',
		'cy',
		'r',
		'fill',
		'stroke',
		'stroke-width',
		'transform',
		'class',
		'style',
	],
	rect: [
		'x',
		'y',
		'width',
		'height',
		'rx',
		'ry',
		'fill',
		'stroke',
		'stroke-width',
		'transform',
		'class',
		'style',
	],
	ellipse: [
		'cx',
		'cy',
		'rx',
		'ry',
		'fill',
		'stroke',
		'stroke-width',
		'transform',
		'class',
		'style',
	],
	line: [
		'x1',
		'y1',
		'x2',
		'y2',
		'stroke',
		'stroke-width',
		'transform',
		'class',
		'style',
	],
	polyline: [
		'points',
		'fill',
		'stroke',
		'stroke-width',
		'transform',
		'class',
		'style',
	],
	polygon: [
		'points',
		'fill',
		'stroke',
		'stroke-width',
		'transform',
		'class',
		'style',
	],
	text: [
		'x',
		'y',
		'dx',
		'dy',
		'font-size',
		'font-family',
		'fill',
		'transform',
		'class',
		'style',
	],
	defs: [],
	symbol: [ 'id', 'viewbox', 'width', 'height' ],
	use: [ 'href', 'xlink:href', 'x', 'y', 'width', 'height', 'transform' ],
	clippath: [ 'id', 'transform' ],
	mask: [ 'id', 'x', 'y', 'width', 'height' ],
	lineargradient: [
		'id',
		'x1',
		'y1',
		'x2',
		'y2',
		'gradientunits',
		'gradienttransform',
	],
	radialgradient: [
		'id',
		'cx',
		'cy',
		'r',
		'fx',
		'fy',
		'gradientunits',
		'gradienttransform',
	],
	stop: [ 'offset', 'stop-color', 'stop-opacity', 'style' ],
	title: [],
	desc: [],
};

/**
 * Removes disallowed attribute values that could still execute code
 * through an otherwise-allowed attribute (e.g. href="javascript:...").
 *
 * @param {string} value Attribute value to check.
 * @return {boolean} Whether the value is safe to keep.
 */
function isSafeAttributeValue( value ) {
	return ! /^\s*javascript:/i.test( value );
}

/**
 * Recursively strips any element/attribute not present in the allowlist.
 *
 * @param {Element} element Element to sanitize in place.
 */
function sanitizeElement( element ) {
	const tagName = element.tagName.toLowerCase();
	const allowedAttributes = ALLOWED_TAGS[ tagName ];

	if ( undefined === allowedAttributes ) {
		element.remove();
		return;
	}

	Array.from( element.attributes ).forEach( ( attribute ) => {
		const attrName = attribute.name.toLowerCase();
		if (
			! allowedAttributes.includes( attrName ) ||
			! isSafeAttributeValue( attribute.value )
		) {
			element.removeAttribute( attribute.name );
		}
	} );

	Array.from( element.children ).forEach( sanitizeElement );
}

/**
 * Sanitizes raw SVG markup for safe use with `dangerouslySetInnerHTML`.
 *
 * @param {string} svgString Raw, decoded SVG markup.
 * @return {string} Sanitized SVG markup, or an empty string if invalid.
 */
export default function sanitizeSvg( svgString ) {
	if ( ! svgString ) {
		return '';
	}

	const parser = new window.DOMParser();
	const doc = parser.parseFromString( svgString, 'image/svg+xml' );

	if ( doc.querySelector( 'parsererror' ) ) {
		return '';
	}

	const svgElement = doc.documentElement;
	if ( ! svgElement || 'svg' !== svgElement.tagName.toLowerCase() ) {
		return '';
	}

	sanitizeElement( svgElement );

	return new window.XMLSerializer().serializeToString( svgElement );
}
