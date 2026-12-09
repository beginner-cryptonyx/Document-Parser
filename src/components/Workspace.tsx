import { useEffect, useState } from "react";
import ChoiceButton from "./small components/ChoiceButton";
import type { ViewFileProps } from "./ViewFile";
import ViewFile from "./ViewFile";
import Editor from "./Editor/Editor";
import {
	generateBlocksFromOCR,
	generateTablesFromOCR,
} from "../lib/block_generator";
import type { Block, Table, TableBlock } from "./Editor/types";

interface WorkspaceProps extends ViewFileProps {
	sessionID: string;
}

interface PayLoad {
	session_id: string;
	texts: Block[];
	tables: Table[];
}

export default function Workspace({ file, sessionID }: WorkspaceProps) {
	const [currentView, setCurrentView] = useState<"Output" | "Editor">(
		"Output",
	);

	const [editorFilePath, setEditorFilePath] = useState<string | null>(null);
	const [parsed, setParsed] = useState<boolean>(false);
	const [blocks, setBlocks] = useState<Block[]>();
	const [tables, setTables] = useState<Table[]>();
	const [imageDimensions, setImageDimensions] = useState<{
		width: number;
		height: number;
	}>();

	async function StartParse() {
		if (sessionID === "ytest") {
			setParsed(true);
			return;
		}
		try {
			const payload = {
				session_id: sessionID,
				filename: file!.name,
			};

			const response = await fetch("/api/start-parse", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(payload),
			});

			if (!response.ok) {
				const data = await response.json();
				throw new Error(JSON.stringify(data.detail));
			} else {
				const data: { message: string; output_file: string } =
					await response.json();
				setEditorFilePath(data.output_file);
			}
			setParsed(true);
		} catch (err: any) {
			console.error("Request failed:", err.message);
		}
	}

	useEffect(() => {
		if (!parsed) return; // Don't fetch before parsing finishes

		async function getOCRData() {
			try {
				const response = await fetch(
					`http://localhost:8000/uploads/${sessionID}/output.json`,
				);

				if (!response.ok) {
					throw new Error(`HTTP error! Status: ${response.status}`);
				}

				const data = await response.json();
				console.log(data);
				setImageDimensions({
					width: data["pages"]["1"]["size"]["width"],
					height: data["pages"]["1"]["size"]["height"],
				});
				const generated_blocks = generateBlocksFromOCR(data);
				const generated_tables = generateTablesFromOCR(data);
				setBlocks(generated_blocks);
				setTables(generated_tables);
			} catch (error) {
				console.error("Failed to load JSON:", error);
			}
		}

		getOCRData();
	}, [parsed, sessionID]);

	function updateBlock(id: string, patch: Partial<Block>) {
		setBlocks((prev) =>
			prev!.map((b) => (b.id === id ? { ...b, ...patch } : b)),
		);
	}

	function updateTableCell(
		tableId: string,
		cellId: string,
		patch: Partial<TableBlock>,
	) {
		setTables((prev) =>
			prev!.map((t) =>
				t.tableId !== tableId
					? t // not this table, leave untouched
					: {
							...t,
							blocks: t.blocks?.map((cell) =>
								cell.id === cellId
									? { ...cell, ...patch }
									: cell,
							),
						},
			),
		);
	}

	async function HandleEdit(payload: PayLoad) {
		try {
			const response = await fetch("/api/edit-json", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(payload),
			});

			if (!response.ok) {
				const res = await response.json();
				console.log(res.detail);
				throw new Error(`HTTP error! Status: ${response.status}`);
			}
			const data = await response.json();
			console.log(data);
		} catch (err) {
			console.log("Could not edit file, error: ", err);
		}
	}

	return (
		<div className="bg-gray-800 p-5">
			{parsed ? (
				<div>
					<ChoiceButton
						choices={["Output", "Editor"]}
						onSelect={(choice: "Output" | "Editor") =>
							setCurrentView(choice)
						}
						selected={currentView}
						className="w-fit mx-auto"
					></ChoiceButton>
					{currentView === "Editor" && blocks && imageDimensions ? (
						<div>
							<Editor
								imageUrl={`http://localhost:8000/uploads/${sessionID}/processed_image.jpg`}
								blocks={blocks!}
								tables={tables}
								pageHeight={imageDimensions!.height}
								pageWidth={imageDimensions!.width}
								onEditBlock={updateBlock}
								onEditTable={updateTableCell}
							></Editor>
							<button
								className="p-5 bg-accent"
								onClick={() => {
									console.log(JSON.stringify(blocks));
									HandleEdit({
										session_id: sessionID,
										texts: blocks!,
										tables: tables!,
									} as PayLoad);
								}}
							>
								Confirm changes
							</button>
						</div>
					) : (
						""
					)}
				</div>
			) : (
				<div>
					<ViewFile file={file}></ViewFile>
					<button
						onClick={() => {
							console.log("hi");
							StartParse();
						}}
					>
						Start Parse
					</button>
				</div>
			)}
			{editorFilePath}
		</div>
	);
}
