import type { Block, Table, TableBlock } from "../components/Editor/types";
import type { Box } from "../components/Editor/types";

export function generateBlocksFromOCR(ocrData: any): Block[] {
	const blocks: Block[] = [];
	const texts = ocrData.texts;
	console.log("OCR Data:", ocrData);
	console.log("Extracted Texts:", texts);

	for (const text of texts) {
		const bbox = text.prov[0].bbox;
		console.log("Bounding Box:", bbox);
		const originalText = text.orig;
		const text_element = text.text;

		blocks.push({
			id: text.self_ref,
			text: text_element,
			original: originalText,
			left: bbox.l,
			top: bbox.t,
			right: bbox.r,
			bottom: bbox.b,
			deleted: false,
		});
	}

	return blocks;
}

export function generateTablesFromOCR(ocrData: any): Table[] {
	const tableData: Table[] = [];
	const tables = ocrData.tables;

	console.log("OCR Data:", ocrData);
	console.log("Extracted Tables:", tables);

	for (const table of tables) {
		const bbox = table.prov[0].bbox;
		console.log("Bounding Box:", bbox);

		const tableContent: TableBlock[] = [];
		for (const cell of table.data.table_cells) {
			const current_table_block: TableBlock = {
				text: cell.text as string,
				original: cell.text as string,
				bottom: cell.bbox.b as number,
				top: cell.bbox.t as number,
				left: cell.bbox.l as number,
				right: cell.bbox.r as number,
				columnHeader: cell.column_header as boolean,
				rowHeader: cell.row_header as boolean,
				rowSection: cell.row_section as boolean,
				column: cell.start_col_offset_idx as number,
				row: cell.start_row_offset_idx as number,
				deleted: false,
				columnSpan: cell.col_span as number,
				rowSpan: cell.row_span as number,
				id: `r${cell.start_row_offset_idx}c${cell.start_col_offset_idx}`,
			};
			tableContent.push(current_table_block);
		}
		tableData.push({
			tableId: table.self_ref,
			left: bbox.l,
			top: bbox.t,
			right: bbox.r,
			bottom: bbox.b,
			blocks: tableContent,
		});
	}

	return tableData;
}
