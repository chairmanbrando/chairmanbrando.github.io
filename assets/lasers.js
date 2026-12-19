// Click the cat picture? You get lasers. Because... reasons. 👀

// Laser colors per cat as `[r, g, b]`. Pick one with `theme` below. The first
// is their fur color more or less.
const laserThemes = {
	cats: { merry: [255, 110,   0], pippin: [255, 205,  40] },
	ukr:  { merry: [  0,  87, 183], pippin: [255, 215,   0] },
	xmas: { merry: [230,  20,  20], pippin: [ 20, 190,  60] },
	red:  { merry: [255,  20,  20], pippin: [255,  20,  20] },
};

const laserTheme = 'xmas';

(function () {
	const img = document.querySelector('img[src*="m&p"]');
	if (! img) return;

	const colors = laserThemes[laserTheme] || laserThemes.cats;

	// Eye centers as fractions of the image's width and height.
	const eyes = [
		{ cat: 'merry',  x: 0.400,  y: 0.412 },
		{ cat: 'merry',  x: 0.458,  y: 0.403 },
		{ cat: 'pippin', x: 0.555,  y: 0.428 },
		{ cat: 'pippin', x: 0.6175, y: 0.430 },
	];

	const calm = false; // window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	const rgba = (c, a) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;

	let canvas, ctx, armed = false, cursor = null, frame = null;

	const setup = function () {
		canvas = document.createElement('canvas');
		canvas.style.cssText = 'position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 9999;';
		document.body.appendChild(canvas);
		ctx = canvas.getContext('2d');

		const resize = () => {
			const dpr = window.devicePixelRatio || 1;
			canvas.width  = innerWidth * dpr;
			canvas.height = innerHeight * dpr;
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		};

		resize();
		window.addEventListener('resize', resize);
	};

	// Wide faint glow, then a hot core, then a white center.
	const beam = function (x1, y1, x2, y2, width, color) {
		const parts = [
			[width * 4, rgba(color, 0.15)],
			[width * 2, rgba(color, 0.6)],
			[width * 0.6, '#fff']
		];

		parts.forEach(([w, style]) => {
			ctx.lineWidth   = w;
			ctx.strokeStyle = style;
			ctx.beginPath();
			ctx.moveTo(x1, y1);
			ctx.lineTo(x2, y2);
			ctx.stroke();
		});
	};

	const glow = function (x, y, radius, color) {
		const g = ctx.createRadialGradient(x, y, 0, x, y, radius);

		g.addColorStop(0, 'rgba(255, 255, 255, 1)');
		g.addColorStop(0.3, rgba(color, 0.8));
		g.addColorStop(1, rgba(color, 0));
		ctx.fillStyle = g;
		ctx.beginPath();
		ctx.arc(x, y, radius, 0, Math.PI * 2);
		ctx.fill();
	};

	const draw = function () {
		ctx.clearRect(0, 0, innerWidth, innerHeight);

		if (armed && cursor) {
			const rect    = img.getBoundingClientRect();
			const flicker = () => calm ? 1 : 0.75 + Math.random() * 0.5;

			ctx.lineCap = 'round';

			eyes.forEach((eye) => {
				const x = rect.left + eye.x * rect.width;
				const y = rect.top + eye.y * rect.height;
				const w = Math.max(1.5, rect.width / 400) * flicker();

				beam(x, y, cursor.x, cursor.y, w, colors[eye.cat]);
				glow(x, y, w * 4, colors[eye.cat]);
			});

			// Both cats' colors blend where the beams land.
			Object.values(colors).forEach((color) => glow(cursor.x, cursor.y, 18 * flicker(), color));
		}

		frame = armed ? requestAnimationFrame(draw) : null;
	};

	const toggle = function (on) {
		armed = on;
		document.documentElement.style.cursor = armed ? 'crosshair' : '';
		document.documentElement.classList.toggle('lasers');
		if (armed && ! frame) frame = requestAnimationFrame(draw);
	};

	img.addEventListener('click', (e) => {
		if (! canvas) setup();
		cursor = { x: e.clientX, y: e.clientY };
		toggle(! armed);
	});

	window.addEventListener('pointermove', (e) => cursor = { x: e.clientX, y: e.clientY });
	window.addEventListener('pointerdown', (e) => cursor = { x: e.clientX, y: e.clientY });
	window.addEventListener('keydown', (e) => (e.key === 'Escape') && toggle(false));
})();
