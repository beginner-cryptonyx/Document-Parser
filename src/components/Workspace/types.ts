// START DOCLING RELATED TYPES

export type Block = bbox & {
	text: string;
};

export type bbox = {
	l: number;
	t: number;
	r: number;
	b: number;

	coord_origin: "TOPLEFT";
};
export type provType = {
	page_no: number;
	bbox: bbox;
	charspan: [number, number];
};

export type Ref = {
	$ref: string;
};

export type DoclangDocument = {
	name: string;
	origin: {
		mimetype: string;
		binary_hash: string | number;
		filename: string;
	};
	body: {
		self_ref: string;
		children: Ref[];
		content_layer: string;
	};
	// groups: {}[];
	texts: {
		self_ref: string;
		parent: Ref;
		children: Ref[];
		content_layer: string;
		label: string;
		prov: provType[];
		text: string;
		orig: string;
	}[];

	tables: {
		self_ref: string;
		parent: Ref;
		children: Ref[];
		content_layer: string;
		label: string;
		prov: provType[];
		data: {
			table_cells: {
				id?: string;
				bbox: bbox;
				text: string;
				row_span: number;
				col_span: number;
				start_row_offset_idx: number;
				start_col_offset_idx: number;
			}[];
		};
	}[];
	groups: {}[];
	pictures: {}[];
	pages: Record<
		number,
		{ size: { width: number; height: number }; page_no: number }
	>;
};

// END DOCLING RELATED TYPES

// START DISPATCH RELATED TYPES
export type Target =
	| { kind: "text"; ref: string }
	| { kind: "cell"; tableRef: string; cellId: string | null };

export type Action =
	| { type: "initialize"; payload: DoclangDocument }
	| { type: "delete"; target: Target }
	| {
			type: "update";
			target: Target;
			changes: { bbox?: bbox; text?: string };
	  };
// | { type: "add"; page_no: number; bbox: bbox };
// END DISPATCH RELATED TYPES
