import { useEffect, useRef, useState } from "react";
import type { Block, DoclangDocument } from "./types";

interface EditorProps {
	doc: DoclangDocument;
	sessionID: string;
}

export default function Editor({ doc, sessionID }: EditorProps) {
	const ref = useRef<HTMLDivElement>(null);

	const [page, setPage] = useState(1);
	const [imageUrl, setImageUrl] = useState<string>("");
	const [scale, setScale] = useState(1);

	const [dimensions, setDimensions] = useState<{
		height: number;
		width: number;
	}>({
		height: doc.pages[page].size.height,
		width: doc.pages[page].size.width,
	});

	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		const ro = new ResizeObserver(([entry]) => {
			setScale(entry.contentRect.width / dimensions.width);
		});
		ro.observe(el);
		return () => ro.disconnect();
	}, [dimensions.width]);

	useEffect(() => {
		setImageUrl(
			`http://localhost:8000/uploads/${sessionID}/pages/${page}.jpg`,
		);
	}, [page]);

	return (
		<div
			ref={ref}
			className="relative "
			style={{
				aspectRatio: `${dimensions.width} / ${dimensions.height}`,
			}}
		>
			<img
				src={imageUrl}
				alt=""
				draggable={false}
				className="absolute inset-0 h-full w-full"
			/>
		</div>
	);
}
