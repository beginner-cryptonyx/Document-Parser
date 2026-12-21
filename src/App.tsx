import UploadFile from "./components/UploadFile";
import { useState, useEffect } from "react";
import { type fileUploadStatus } from "./types";
import type { Block } from "./components/Workspace/types";
import ViewFile from "./components/ViewFile";
import Workspace from "./components/Workspace/Workspace";
import Editor from "./components/Workspace/Editor";
import { generateBlocksFromOCR } from "./lib/block_generator";

interface StartSessionResponse {
	SessionID: string;
}

export default function App() {
	const [uploadStatus, setUploadStatus] = useState<fileUploadStatus>("idle");
	const [selectedFile, setSelectedFile] = useState<File | null>(null);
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

	// // temp code
	// const [parsed, setParsed] = useState<boolean>(false);

	// useEffect(() => {
	// 	if (!parsed) return; // Don't fetch before parsing finishes

	// 	async function getOCRData() {
	// 		try {
	// 			const response = await fetch(
	// 				`http://localhost:8000/uploads/ytest/output_temp.json`,
	// 			);

	// 			if (!response.ok) {
	// 				throw new Error(`HTTP error! Status: ${response.status}`);
	// 			}

	// 			const data = await response.json();
	// 			console.log(data);
	// 		} catch (error) {
	// 			console.error("Failed to load JSON:", error);
	// 		}
	// 	}

	// 	getOCRData();
	// }, [parsed, sessionID]);

	// //temp code end

	return (
		sessionID && (
			<div>
				<p>{sessionID}</p>
				<button onClick={checkHealth}>check health</button>
				<p>Health: {health}</p>
				{uploadStatus !== "success" ? (
					<UploadFile
						file={selectedFile}
						setFile={setSelectedFile}
						status={uploadStatus}
						setStatus={setUploadStatus}
						sessionID={sessionID}
					/>
				) : (
					<Workspace
						sessionID={sessionID}
						filename={selectedFile!.name}
					></Workspace>
				)}
				{/* <button
					className="p-3 bg-accent"
					onClick={() => setParsed(true)}
				>
					{" "}
					Test Editor{" "}
				</button> */}

				<div className="">
					<Workspace
						sessionID="ytest"
						filename="E02_bank_statement.jpg"
					></Workspace>
				</div>
			</div>
		)
	);
}
