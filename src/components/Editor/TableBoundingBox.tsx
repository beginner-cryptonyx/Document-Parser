import { useEffect, useRef, useState } from "react";
import { toPercentStyle } from "./Geometry";
import TextBoundingBox from "./TextBoundingBox";
import type { Block, Table, TableBlock } from "./types";

interface TableBoundingBoxProps {
	table: Table;
	scale: number;
	imageWidth: number;
	imageHeight: number;
	onChange: (
		TableID: string,
		CellID: string,
		patch: Partial<TableBlock>,
	) => void;
}

export default function TableBoundingBox({
	table,
	scale,
	imageWidth,
	imageHeight,
	onChange,
}: TableBoundingBoxProps) {
	function tableUpdate(id: string, patch: Partial<Block>) {
		onChange(table.tableId, id, patch);
	}
	return (
		<>
			{/* Table bounding box */}
			<div
				className="absolute border-2 border-blue-500"
				style={{
					...toPercentStyle(table, imageWidth, imageHeight),
					zIndex: 0,
				}}
			/>

			{/* Text bounding boxes (now siblings, positioned relative to the grandparent) */}
			{table.blocks?.map((block) => (
				<TextBoundingBox
					key={block.id} // Make sure to include a unique key
					block={block}
					imageHeight={imageHeight}
					imageWidth={imageWidth}
					scale={scale}
					onChange={tableUpdate}
				/>
			))}
		</>
	);
}
