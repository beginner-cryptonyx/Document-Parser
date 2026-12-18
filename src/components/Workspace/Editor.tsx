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
				aspectRatio: `${dimensions.width} / ${dimensions.height}`,
			}}
		>
			<img
				src={imageUrl}
				alt=""
				draggable={false}
				className="absolute inset-0 h-full w-full"
			/>
			{doc.texts
				.filter((text) => text.prov[0].page_no === page)
				.map((text) => {
					return (
						<BoundingBox
							box={text.prov[0].bbox}
							pageHeight={dimensions.height}
							pageWidth={dimensions.width}
							text={text.text}
							scale={scale}
							{...boxProps({ kind: "text", ref: text.self_ref })}
						></BoundingBox>
					);
				})}
			{doc.tables
				.filter((table) => table.prov[0].page_no === page)
				.map((table) => {
					return table.data.table_cells.map((cell) => (
						<BoundingBox
							text={cell.text}
							pageHeight={dimensions.height}
							pageWidth={dimensions.width}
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
