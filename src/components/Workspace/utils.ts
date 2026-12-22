import type { bbox, DoclangDocument, provType, Ref } from "./types";

const toBBox = (b: bbox): bbox => ({
	l: b.l,
	t: b.t,
	r: b.r,
	b: b.b,
	coord_origin: "TOPLEFT",
});

const toProv = (p: provType): provType => ({
	page_no: p.page_no,
	bbox: toBBox(p.bbox),
	charspan: [p.charspan[0], p.charspan[1]],
});

const toRef = (r: Ref): Ref => ({ $ref: r.$ref });

export function toDocument(raw: DoclangDocument): DoclangDocument {
	return {
		name: raw.name,
		origin: {
			mimetype: raw.origin.mimetype,
			binary_hash: raw.origin.binary_hash,
			filename: raw.origin.filename,
		},
		body: {
			self_ref: raw.body.self_ref,
			children: raw.body.children.map(toRef),
			content_layer: raw.body.content_layer,
		},
		texts: raw.texts.map((t) => ({
			self_ref: t.self_ref,
			parent: toRef(t.parent),
			children: t.children.map(toRef),
			content_layer: t.content_layer,
			label: t.label,
			prov: t.prov.map(toProv),
			text: t.text,
			orig: t.orig,
		})),
		tables: raw.tables.map((tb) => ({
			self_ref: tb.self_ref,
			parent: toRef(tb.parent),
			children: tb.children.map(toRef),
			content_layer: tb.content_layer,
			label: tb.label,
			prov: tb.prov.map(toProv),
			data: {
				table_cells: tb.data.table_cells.map((c) => ({
					bbox: toBBox(c.bbox),
					row_span: c.row_span,
					col_span: c.col_span,
					start_row_offset_idx: c.start_row_offset_idx,
					start_col_offset_idx: c.start_col_offset_idx,
					text: c.text,
				})),
			},
		})),
		groups: raw.groups,
		pictures: raw.pictures,
		pages: Object.fromEntries(
			Object.entries(raw.pages).map(([pageNo, p]) => [
				pageNo,
				{
					page_no: p.page_no,
					size: { width: p.size.width, height: p.size.height },
				},
			]),
		),
	};
}

export function addTableCellIds(doc: DoclangDocument): DoclangDocument {
	return {
		...doc,
		tables: doc.tables.map((table) => {
			return {
				...table,
				data: {
					...table.data,
					table_cells: table.data.table_cells.map((table_cell, i) => {
						return {
							...table_cell,
							id: `${i}-r${table_cell.start_row_offset_idx}c${table_cell.start_col_offset_idx}`,
						};
					}),
				},
			};
		}),
	};
}

export default function FormatDocling(raw: DoclangDocument): DoclangDocument {
	let doc = toDocument(raw);
	doc = addTableCellIds(doc);
	return doc;
}
