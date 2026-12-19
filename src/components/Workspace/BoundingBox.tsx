import React, { useEffect, useState } from "react";
import {
	calculateFontSize,
	getEdgesToResize,
	isResizing,
	moveBox,
	resizeBox,
	setAppropriateCursorStyle,
	toPercentStyle,
} from "./Geometry";
import type { bbox } from "./types";

interface BoundingBoxProps {
	box: bbox;
	pageWidth: number;
	pageHeight: number;
	text: string;
	scale: number;
	onCommitBox: (b: bbox) => void;
	onTextChange: (t: string) => void;
	onDelete: () => void;
}

export default function BoundingBox({
	box,
	pageHeight,
	pageWidth,
	text,
	scale,
	onCommitBox,
	onTextChange,
	onDelete,
}: BoundingBoxProps) {
	const [draft, setDraft] = useState<bbox | null>(null);
	const live = draft ?? box;

	const [fontSize, setFontSize] = useState<number>(15);

	useEffect(() => {
		setFontSize(
			calculateFontSize({
				box: box,
				scale: scale,
				textLength: text.length,
			}),
		);
	}, [scale, pageWidth, pageHeight, live, text.length, box]);

	// START OF CODE TO HANDLE INTERACTIVE STUFF
	function handleMouseDown(e: React.MouseEvent<HTMLTextAreaElement>) {
		if (e.button !== 0) return;

		const edges = getEdgesToResize(
			e,
			e.currentTarget.getBoundingClientRect(),
		);

		if (!isResizing(edges) && !e.shiftKey) return;

		e.preventDefault();

		const startX = e.clientX;
		const startY = e.clientY;

		const start: bbox = { ...box };
		let latest = box;

		function onMouseMove(moveEvent: MouseEvent) {
			const dx = (moveEvent.clientX - startX) / scale;
			const dy = (moveEvent.clientY - startY) / scale;

			latest = isResizing(edges)
				? resizeBox(start, edges, dx, dy)
				: moveBox(start, dx, dy);
			setDraft(latest);
		}

		function onMouseUp() {
			onCommitBox(latest);
			window.removeEventListener("mousemove", onMouseMove);
			window.removeEventListener("mouseup", onMouseUp);
			setDraft(null);
		}

		window.addEventListener("mousemove", onMouseMove);
		window.addEventListener("mouseup", onMouseUp);
	}

	function handleMouseMove(e: React.MouseEvent<HTMLTextAreaElement>) {
		if (e.button) return;

		const edges = getEdgesToResize(
			e,
			e.currentTarget.getBoundingClientRect(),
		);

		e.currentTarget.style.cursor = setAppropriateCursorStyle(
			edges,
			e.shiftKey,
		);
	}

	function onContextMenu(e: React.MouseEvent<HTMLTextAreaElement>) {
		e.preventDefault();
		if (e.shiftKey) {
			onDelete();
		} else {
			if (
				window.confirm(
					"Are you sure you want to delete this bounding box?",
				)
			) {
				onDelete();
			}
		}
	}

	return (
		<textarea
			value={text}
			onMouseDown={handleMouseDown}
			onMouseLeave={(e) => {
				e.currentTarget.style.cursor = "text";
			}}
			onMouseMove={handleMouseMove}
			onChange={(e) => onTextChange(e.target.value)}
			onContextMenu={onContextMenu}
			style={{
				...toPercentStyle({
					box: live,
					Width: pageWidth,
					Height: pageHeight,
				}),
				fontSize: `${fontSize}px`,
			}}
			className="absolute resize-none overflow-hidden rounded-sm px-0.5 leading-tight border border-green-500 bg-white/50 focus:z-10 focus:overflow-auto focus:bg-white"
		></textarea>
	);
}
