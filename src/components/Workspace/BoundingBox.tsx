import { useEffect, useState } from "react";
import { calculateFontSize, toPercentStyle } from "./Geometry";
import type { bbox } from "./types";

interface BoundingBoxProps {
	box: bbox;
	pageWidth: number;
	pageHeight: number;
	text: string;
	scale: number;
}

export default function BoundingBox({
	box,
	pageHeight,
	pageWidth,
	text,
	scale,
}: BoundingBoxProps) {
	const [fontSize, setFontSize] = useState<number>(15);

	useEffect(() => {
		setFontSize(
			calculateFontSize({
				box: box,
				scale: scale,
				textLength: text.length,
			}),
		);
	}, [scale, pageWidth, pageHeight]);

	return (
		<textarea
			style={{
				...toPercentStyle({
					box: box,
					Width: pageWidth,
					Height: pageHeight,
				}),
				fontSize: `${fontSize}px`,
			}}
			className="absolute resize-none overflow-hidden rounded-sm px-0.5 leading-tight border border-green-500 bg-white/50 focus:z-10 focus:overflow-auto focus:bg-white"
		>
			{text}
		</textarea>
	);
}
