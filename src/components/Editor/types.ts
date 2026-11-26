export type Box = {
	left: number;
	top: number;
	right: number;
	bottom: number;
};

export type Block = Box & {
	id: string;
	text: string;
	original: string;
	deleted: boolean;
};

export type TableBlock = Block & {
	column: number;
	row: number;
	columnSpan?: number;
	rowSpan?: number;
	columnHeader?: boolean;
	rowHeader?: boolean;
	rowSection?: boolean;
};

export type Table = Box & {
	tableId: string;
	blocks?: TableBlock[];
};
