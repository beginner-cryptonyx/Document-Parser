import { useEffect, useState, useReducer } from "react";
import ChoiceButton from "../small components/ChoiceButton";
import type { ViewFileProps } from "../ViewFile";
import ViewFile from "../ViewFile";
import Editor from "./Editor";

import type { DoclangDocument } from "./types";
import { toDocument } from "./utils";

interface WorkspaceProps extends ViewFileProps {
	sessionID: string;
}

interface PayLoad {
	session_id: string;
	// texts: Block[];
	// tables: Table[];
}

type actions =
	| { type: "initialize"; payload: DoclangDocument }
	| { type: "move" }
	| { type: "delete" }
	| { type: "resize" }
	| { type: "textUpdate" };

function reducer(
	state: DoclangDocument | null,
	action: actions,
): DoclangDocument | null {
	switch (action.type) {
		case "initialize":
			return action.payload;
		default:
			return null;
	}
}

export default function Workspace({ file, sessionID }: WorkspaceProps) {
	const [currentView, setCurrentView] = useState<"Output" | "Editor">(
		"Output",
	);

	const [editorFilePath, setEditorFilePath] = useState<string | null>(null);
	const [parsed, setParsed] = useState<boolean>(false);
	// const [imageDimensions, setImageDimensions] = useState<{
	// 	width: number;
	// 	height: number;
	// }>();

	const [state, dispatch] = useReducer(reducer, null);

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
					`http://localhost:8000/uploads/${sessionID}/output_temp.json`,
				);

				if (!response.ok) {
					throw new Error(`HTTP error! Status: ${response.status}`);
				}

				const raw = (await response.json()) as DoclangDocument;
				const doc = toDocument(raw);
				console.log(doc);
				dispatch({ type: "initialize", payload: doc });
				// setImageDimensions({
				// 	width: doc["pages"]["1"]["size"]["width"],
				// 	height: doc["pages"]["1"]["size"]["height"],
				// });
				// const generated_blocks = generateBlocksFromOCR(data);
				// setBlocks(generated_blocks);
			} catch (error) {
				console.error("Failed to load JSON:", error);
			}
		}

		getOCRData();
	}, [parsed, sessionID]);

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
					{currentView === "Editor" && state ? (
						<div>
							<Editor
								doc={state!}
								sessionID={sessionID}
								// pageHeight={imageDimensions!.height}
								// pageWidth={imageDimensions!.width}
							></Editor>
							<button className="p-5 bg-accent">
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
