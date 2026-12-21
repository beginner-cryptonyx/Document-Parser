import { useEffect, useRef, useState, type Dispatch } from "react";
import type { Action, bbox, Block, DoclangDocument, Target } from "./types";
import BoundingBox from "./BoundingBox";

interface EditorProps {
	doc: DoclangDocument;
	sessionID: string;
	dispatch: Dispatch<Action>;
}

export default function Editor({ doc, sessionID, dispatch }: EditorProps) {
	const ref = useRef<HTMLDivElement>(null);

	const [page, setPage] = useState(1);
	const [scale, setScale] = useState(1);

	const { width, height } = doc.pages[page].size;
	const imageUrl = `http://localhost:8000/uploads/${sessionID}/pages/${page}.jpg`;

	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		const ro = new ResizeObserver(([entry]) => {
			setScale(entry.contentRect.width / width);
		});
		ro.observe(el);
		return () => ro.disconnect();
	}, [width]);

	function boxProps(target: Target) {
		return {
			onCommitBox: (bbox: bbox) =>
				dispatch({ type: "update", target, changes: { bbox } }),
			onTextChange: (text: string) =>
				dispatch({ type: "update", target, changes: { text } }),
			onDelete: () => dispatch({ type: "delete", target }),
		};
	}
	return (
		<div
			ref={ref}
			className="relative "
			style={{
				aspectRatio: `${width} / ${height}`,
			}}
		>
			<img
				src={imageUrl}
				alt=""
				draggable={false}
				className="absolute inset-0 h-full w-full"
			/>
			{doc.texts
				.filter(
					(text) =>
						text.prov[0].page_no === page &&
						text.content_layer !== "invisible",
				)
				.map((text) => {
					return (
						<BoundingBox
							box={text.prov[0].bbox}
							pageHeight={height}
							pageWidth={width}
							text={text.text}
							scale={scale}
							{...boxProps({ kind: "text", ref: text.self_ref })}
						></BoundingBox>
					);
				})}
			{doc.tables
				.filter((table) => table.prov[0].page_no === page && table.content_layer !== "invisible",)
				.map((table) => {
					return table.data.table_cells.map((cell) => (
						<BoundingBox
							text={cell.text}
							pageHeight={height}
							pageWidth={width}
							box={cell.bbox}
							scale={scale}
							{...boxProps({
								kind: "cell",
								tableRef: table.self_ref,
								cellId: cell.id!,
							})}
						></BoundingBox>
					));
				})}
		</div>
	);
}
