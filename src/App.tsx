import UploadFile from "./components/UploadFile";
import { useState, useEffect } from "react";
import { type fileUploadStatus } from "./types";
import type { Block } from "./components/Editor/types";
import ViewFile from "./components/ViewFile";
import Workspace from "./components/Workspace";
import Editor from "./components/Editor/Editor";
import {generateBlocksFromOCR} from "./lib/block_generator";

interface StartSessionResponse {
	SessionID: string;
}

export default function App() {
	const [uploadStatus, setUploadStatus] = useState<fileUploadStatus>("idle");
	const [selectedFile, setSelectedFiles] = useState<File | null>(null);
	const [sessionID, setSessionID] = useState<string | null>(null);

	const [health, setHeath] = useState<"Healthy" | "Unhealthy" | "Unknown">(
		"Unknown",
	);
	async function checkHealth() {
		const req = await fetch("/api/health");
		if (!req.ok) {
			setHeath("Unhealthy");
		} else {
			setHeath("Healthy");
		}
	}

	useEffect(() => {
		async function startSession() {
			const req = await fetch("/api/start-session");

			if (req.ok) {
				const response: StartSessionResponse = await req.json();
				setSessionID(response.SessionID);
			}
		}

		void startSession();
	}, []);

	// temp code
	const [parsed, setParsed] = useState<boolean>(false);
	const [blocks, setBlocks] = useState<Block[]>();
	const [jsonOutput, setJsonOutput] = useState<Block[]>();

	function updateBlock(id: string, patch: Partial<Block>) {
		setBlocks((prev) =>
			prev!.map((b) => (b.id === id ? { ...b, ...patch } : b)),
		);
	}
	useEffect(() => {
		if (!parsed) return; // Don't fetch before parsing finishes

		async function getOCRData() {
			try {
				const response = await fetch(
					`http://localhost:8000/uploads/ytest/output.json`,
				);

				if (!response.ok) {
					throw new Error(`HTTP error! Status: ${response.status}`);
				}

				const data = await response.json();
				console.log(data);

				const generated_blocks = generateBlocksFromOCR(data);
				setBlocks(generated_blocks);
				console.log(blocks);
			} catch (error) {
				console.error("Failed to load JSON:", error);
			}
		}

		getOCRData();
	}, [parsed, sessionID]);



	//temp code end

	return (
		sessionID && (
			<div>
				<p>{sessionID}</p>
				<button onClick={checkHealth}>check health</button>
				<p>Health: {health}</p>
				<UploadFile
					selectedFile={selectedFile}
					status={uploadStatus}
					setSelectedFiles={setSelectedFiles}
					setStatus={setUploadStatus}
					sessionID={sessionID}
				/>
				{uploadStatus === "success" && selectedFile && (
					<Workspace
						file={selectedFile}
						sessionID={sessionID}
					></Workspace>
				)}
				<button
					className="p-3 bg-accent"
					onClick={() => setParsed(true)}
				>
					{" "}
					Test Editor{" "}
				</button>
				{blocks && (
					<div className="w-[70vw]">

						<Workspace
							sessionID="ytest"
							file={null}
						></Workspace>

					</div>
				)}
			</div>
		)
	);
}
