/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { addDisposableListener } from '../../../../base/browser/dom.js';
import { DisposableStore, toDisposable } from '../../../../base/common/lifecycle.js';

const DRAG_THRESHOLD_DEG = 6;
const SAMPLE_WINDOW_MS = 110;
const FLICK_GAIN = 1.28;
const MAX_OMEGA = 1800;
const VISCOUS = 0.48;
const COULOMB = 16;
const GRAVITY = 260;
const SETTLE_SPEED = 95;
const SETTLE_SPRING = 9.5;
const SETTLE_DAMP = 4.2;
const REST_OMEGA = 12;
const REST_ALIGN_DEG = 2.5;

/**
 * Drag around the emblem to spin it. Clockwise drag rotates clockwise, and the
 * other way rotates counter-clockwise. A release coasts, then settles upright.
 */
export function trackEmblemWheel(wrap: HTMLElement, emblem: HTMLElement, disposables: DisposableStore): void {
	const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	let rotation = 0;
	let velocity = 0;
	let pointerDown = false;
	let dragging = false;
	let lastAngle = 0;
	let lastTime = 0;
	let dragDistance = 0;
	let physicsId = 0;
	const samples: { t: number; omega: number }[] = [];

	const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
	const principalDeg = (deg: number) => ((deg % 360) + 360) % 360;

	const applyRotation = () => {
		emblem.style.transform = `rotate(${rotation}deg)`;
	};

	const stopPhysics = () => {
		if (physicsId) {
			cancelAnimationFrame(physicsId);
			physicsId = 0;
		}
	};

	const pointerAngle = (event: PointerEvent) => {
		const rect = wrap.getBoundingClientRect();
		return Math.atan2(
			event.clientY - (rect.top + rect.height / 2),
			event.clientX - (rect.left + rect.width / 2)
		);
	};

	const shortestDelta = (from: number, to: number) => {
		let delta = to - from;
		while (delta > Math.PI) {
			delta -= Math.PI * 2;
		}
		while (delta < -Math.PI) {
			delta += Math.PI * 2;
		}
		return delta;
	};

	const shortestDeg = (from: number, to: number) => {
		let delta = to - from;
		while (delta > 180) {
			delta -= 360;
		}
		while (delta < -180) {
			delta += 360;
		}
		return delta;
	};

	const recordSample = (omega: number, now: number) => {
		samples.push({ t: now, omega });
		const cutoff = now - SAMPLE_WINDOW_MS;
		while (samples.length && samples[0].t < cutoff) {
			samples.shift();
		}
	};

	const releaseVelocity = () => {
		if (!samples.length) {
			return velocity;
		}
		let weighted = 0;
		let weightSum = 0;
		const newest = samples[samples.length - 1].t;
		for (const sample of samples) {
			const age = newest - sample.t;
			const weight = 1 + (SAMPLE_WINDOW_MS - age) / SAMPLE_WINDOW_MS;
			weighted += sample.omega * weight;
			weightSum += weight;
		}
		return (weighted / weightSum) * FLICK_GAIN;
	};

	const startPhysics = () => {
		if (reduceMotion) {
			velocity = 0;
			return;
		}
		stopPhysics();
		velocity = clamp(velocity, -MAX_OMEGA, MAX_OMEGA);
		let previous = performance.now();
		const tick = (now: number) => {
			let dt = (now - previous) / 1000;
			previous = now;
			dt = Math.min(Math.max(dt, 0), 0.032);

			const toRest = shortestDeg(principalDeg(rotation), 0);
			const speed = Math.abs(velocity);
			const gravityAccel = GRAVITY * Math.sin(toRest * Math.PI / 180);
			const viscousAccel = -VISCOUS * velocity;
			const coulombAccel = speed > 0.4 ? -COULOMB * Math.sign(velocity) : 0;
			let accel = gravityAccel + viscousAccel + coulombAccel;
			if (speed < SETTLE_SPEED) {
				accel += toRest * SETTLE_SPRING - velocity * SETTLE_DAMP;
			}

			velocity = clamp(velocity + accel * dt, -MAX_OMEGA, MAX_OMEGA);
			rotation += velocity * dt;
			applyRotation();

			if (Math.abs(velocity) < REST_OMEGA && Math.abs(toRest) < REST_ALIGN_DEG) {
				velocity = 0;
				rotation = Math.round(rotation / 360) * 360;
				applyRotation();
				physicsId = 0;
				return;
			}
			physicsId = requestAnimationFrame(tick);
		};
		physicsId = requestAnimationFrame(tick);
	};

	const onPointerDown = (event: PointerEvent) => {
		if (event.button !== 0) {
			return;
		}
		event.preventDefault();
		pointerDown = true;
		dragging = false;
		dragDistance = 0;
		samples.length = 0;
		lastAngle = pointerAngle(event);
		lastTime = performance.now();
		stopPhysics();
		try {
			wrap.setPointerCapture(event.pointerId);
		} catch {
			// The event is not capturable.
		}
	};

	const onPointerMove = (event: PointerEvent) => {
		if (!pointerDown) {
			return;
		}
		const angle = pointerAngle(event);
		const now = performance.now();
		const deltaDeg = shortestDelta(lastAngle, angle) * (180 / Math.PI);
		const dt = now - lastTime;
		dragDistance += Math.abs(deltaDeg);
		if (!dragging) {
			if (dragDistance < DRAG_THRESHOLD_DEG) {
				lastAngle = angle;
				lastTime = now;
				return;
			}
			dragging = true;
			wrap.classList.add('is-dragging');
		}
		rotation += deltaDeg;
		if (dt >= 8) {
			const omega = clamp(deltaDeg / (dt / 1000), -MAX_OMEGA, MAX_OMEGA);
			velocity = omega;
			recordSample(omega, now);
		}
		lastAngle = angle;
		lastTime = now;
		applyRotation();
	};

	const endDrag = (event: PointerEvent) => {
		if (!pointerDown) {
			return;
		}
		pointerDown = false;
		wrap.classList.remove('is-dragging');
		if (wrap.hasPointerCapture(event.pointerId)) {
			try {
				wrap.releasePointerCapture(event.pointerId);
			} catch {
				// Already released.
			}
		}
		if (!dragging) {
			return;
		}
		dragging = false;
		velocity = releaseVelocity();
		startPhysics();
	};

	disposables.add(addDisposableListener(wrap, 'pointerdown', onPointerDown));
	disposables.add(addDisposableListener(wrap, 'pointermove', onPointerMove));
	disposables.add(addDisposableListener(wrap, 'pointerup', endDrag));
	disposables.add(addDisposableListener(wrap, 'pointercancel', endDrag));
	disposables.add(toDisposable(stopPhysics));
}
