import { useEffect, useState, useReducer } from "react";
import ChoiceButton from "../small components/ChoiceButton";
import type { ViewFileProps } from "../ViewFile";
import ViewFile from "../ViewFile";
import JsonView from "@uiw/react-json-view";
import { vscodeTheme } from "@uiw/react-json-view/vscode";
import Editor from "./Editor";

import type { Action, bbox, DoclangDocument, Target } from "./types";
import FormatDocling from "./utils";

interface WorkspaceProps {
	sessionID: string;
	filename: string;
}

interface PayLoad {
	session_id: string;
	filename: string;
	doc: DoclangDocument;
}

// START - REDUCER HELPERS
function patchTarget(
	doc: DoclangDocument,
	target: Target,
	changes: { bbox?: bbox; text?: string },
): DoclangDocument {
	if (target.kind === "text") {
		return {
			...doc,
			texts: doc.texts.map((textBox) => {
				if (textBox.self_ref !== target.ref) return textBox;
				return {
					...textBox,
					text: changes.text ?? textBox.text,
					prov: changes.bbox
						? [
								{ ...textBox.prov[0], bbox: changes.bbox },
								...textBox.prov.slice(1),
							]
						: textBox.prov,
				};
			}),
		};
	} else {
		return {
			...doc,
			tables: doc.tables.map((table) => {
				if (table.self_ref !== target.tableRef) return table;
				return {
					...table,

					data: {
						...table.data,
						table_cells: table.data.table_cells.map((cell) => {
							if (cell.id !== target.cellId) return cell;
							return {
								...cell,
								bbox: changes.bbox ?? cell.bbox,
								text: changes.text ?? cell.text,
							};
						}),
					},
				};
			}),
		};
	}
}

function deleteTarget(doc: DoclangDocument, target: Target): DoclangDocument {
	if (target.kind === "text") {
		return {
			...doc,
			texts: doc.texts.map((text) =>
				text.self_ref === target.ref
					? { ...text, content_layer: "invisible" }
					: text,
			),
		};
	} else if (!target.cellId) {
		return {
			...doc,
			tables: doc.tables.map((table) =>
				table.self_ref === target.tableRef
					? { ...table, content_layer: "invisible" }
					: table,
			),
		};
	} else
		return {
			...doc,
			tables: doc.tables.map((table) => {
				if (table.self_ref !== target.tableRef) return table;
				return {
					...table,
					data: {
						...table.data,
						table_cells: table.data.table_cells.filter(
							(cell) => cell.id !== target.cellId,
						),
					},
				};
			}),
		};
}
// END - REDUCER HELPERS

// START - REDUCER
function reducer(
	state: DoclangDocument | null,
	action: Action,
): DoclangDocument | null {
	if (action.type === "initialize") return action.payload;
	if (!state) return state;
	switch (action.type) {
		case "update":
			return patchTarget(state, action.target, action.changes);
		case "delete":
			return deleteTarget(state, action.target);
		default:
			return null;
	}
}
// END - REDUCER

export default function Workspace({ sessionID, filename }: WorkspaceProps) {
	const [currentView, setCurrentView] = useState<
		"JSON" | "Editor" | "Raw Image"
	>("Editor");

	const [editorFilePath, setEditorFilePath] = useState<string | null>(null);
	const [generated, setGenerated] = useState<boolean>(false);
	const [parsed, setParsed] = useState<boolean>(false);

	const [state, dispatch] = useReducer(reducer, null);

	async function StartParse() {
		if (sessionID === "ytest") {
			setParsed(true);
			return;
		}
		try {
			const payload = {
				session_id: sessionID,
				filename: filename,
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
					`http://localhost:8000/uploads/${sessionID}/output_temp.json`,
					{ cache: "no-store" },
				);

				if (!response.ok) {
					throw new Error(`HTTP error! Status: ${response.status}`);
				}

				const raw = (await response.json()) as DoclangDocument;
				const doc = FormatDocling(raw);
				console.log(doc);

				dispatch({ type: "initialize", payload: doc });
			} catch (error) {
				console.error("Failed to load JSON:", error);
			}
		}

		getOCRData();
	}, [parsed, sessionID]);

	async function GenerateFiles(payload: PayLoad) {
		try {
			const response = await fetch("/api/generate-files", {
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
			setGenerated(true);
			console.log(data);
		} catch (err) {
			console.log("Could not generate files:  ", err);
		}
	}

	return (
		<div className="bg-gray-800 p-5">
			{parsed ? (
				<div>
					<ChoiceButton
						choices={["Raw Image", "Editor", "JSON"]}
						onSelect={(choice: "Raw Image" | "Editor" | "JSON") =>
							setCurrentView(choice)
						}
						selected={currentView}
						className="w-fit mx-auto mb-10"
					></ChoiceButton>

					{state && (
						<>
							<div
								className={`${currentView === "Editor" ? "" : "hidden"}`}
							>
								<Editor
									doc={state!}
									sessionID={sessionID}
									dispatch={dispatch}
								></Editor>
								{/* <button className="p-5 bg-accent">
									Confirm changes
								</button> */}
							</div>
							<div
								className={`flex flex-col ${currentView === "JSON" ? "" : "hidden"}`}
							>
								<div className="flex px-5 py-2.5 text-gray-800 bg-yellow-400 rounded-xl mb-10">
									INFO: Exported JSON won't be the same as
									JSON in the viewer above. Always use the
									Generate button instead of copying the JSON
									in the viewer
								</div>
								<JsonView
									value={Object(state)}
									style={vscodeTheme}
									collapsed={1}
								/>
								<div className="flex justify-center mt-10 items-center ">
									{generated ? (
										<>
											<a
												className="px-4 py-2 bg-blue-500 rounded-md hover:bg-blue-600 transition-all duration-100 m-2 cursor-pointer active:bg-blue-400"
												href={`http://localhost:8000/download/${sessionID}/${encodeURIComponent(`${filename}.json`)}`}
											>
												Export JSON
											</a>
											<a
												className="px-4 py-2 bg-green-500 rounded-md hover:bg-green-600 transition-all duration-100 m-2 cursor-pointer active:bg-green-400"
												href={`http://localhost:8000/download/${sessionID}/${encodeURIComponent(`${filename}.md`)}`}
											>
												Export Markdown
											</a>
										</>
									) : (
										<button
											className="px-4 py-2 bg-green-500 rounded-md hover:bg-green-600 transition-all duration-100 m-2 cursor-pointer active:bg-green-400"
											onClick={() =>
												GenerateFiles({
													session_id: sessionID,
													filename: filename,
													doc: state,
												})
											}
										>
											Generate Files
										</button>
									)}
								</div>
							</div>
						</>
					)}
				</div>
			) : (
				<div>
					{/* <ViewFile file={file}></ViewFile> */}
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
