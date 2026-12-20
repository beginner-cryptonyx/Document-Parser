import React, { useEffect, useRef, useState } from "react";
import type { fileUploadStatus } from "../types";

interface UploadResult {
	filename: string;
	content_type: string;
	file_size: any;
}

interface UploadFileProps {
	file: File | null;
	setFile: (fileObject: File | null) => void;
	status: fileUploadStatus;
	setStatus: (status: fileUploadStatus) => void;
	sessionID: string;
}

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/jpg"];
const MAX_SIZE = 200 * 1024 * 1024; // 200 MB

export default function UploadFile({
	file,
	setFile,
	sessionID,
	setStatus,
	status,
}: UploadFileProps) {
	const inputRef = useRef<HTMLInputElement>(null);
	const [previewUrl, setPreviewUrl] = useState<string | null>(null);
	const [returnData, setReturnData] = useState<UploadResult | null>(null);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	useEffect(() => {
		if (!file) {
			setPreviewUrl(null);
			return;
		}

		const objectUrl = URL.createObjectURL(file);
		setPreviewUrl(objectUrl);

		return () => {
			URL.revokeObjectURL(objectUrl);
		};
	}, [file]);

	const validate = (file: File): string | null => {
		if (!ACCEPTED_TYPES.includes(file.type)) {
			return "Unsupported file type. Please upload a JPEG or PNG image.";
		}
		if (file.size > MAX_SIZE) {
			return `File is too large (max ${MAX_SIZE / 1024 / 1024} MB).`;
		}
		return null;
	};

	useEffect(() => {
		console.log(file);
	}, [file]);

	const uploadFile = async (file: File) => {
		setErrorMessage(null);
		setReturnData(null);

		const validationError = validate(file);
		if (validationError) {
			setFile(null);
			setErrorMessage(validationError);
			setStatus("error");
			return;
		}

		setFile(file);
		setStatus("uploading");

		try {
			const formData = new FormData();
			formData.append("file", file); // field name must match FastAPI param
			formData.append("session_id", sessionID); // field name must match FastAPI param

			const res = await fetch(
				`/api/upload-file/?session_id=${sessionID}`,
				{
					method: "POST",
					body: formData,
				},
			);

			if (!res.ok) {
				const detail = await res.json().catch(() => null);
				throw new Error(
					detail?.detail ?? `Upload failed (${res.status})`,
				);
			}

			const data: UploadResult = await res.json();
			setReturnData(data);
			setStatus("success");
		} catch (err) {
			setErrorMessage(
				err instanceof Error ? err.message : "Upload failed.",
			);
			setStatus("error");
		}
	};

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (file) setFile(file);
		// if (file) uploadFile(file);
		e.target.value = ""; // allow re-selecting the same file
	};

	return (
		<div className="p-20 m-5 border-6 border-gray-500/60 border-dashed flex justify-center items-center flex-col">
			<input
				ref={inputRef}
				type="file"
				accept={ACCEPTED_TYPES.join(",")}
				onChange={handleChange}
				className="hidden"
			/>
			{!file ? (
				<>
					<img src="upload.png" alt="" width={40} className="mb-8" />
					<h2 className="text-center text-xl">
						Choose a file, or Drag and Drop it here
					</h2>
					<h4 className="text-center text-sm text-gray-500 mt-2">
						JPEG, PNG, JPG and <del>PDF</del>{" "}
						<ins className="text-xs text-gray-500/40">
							(coming soon)
						</ins>{" "}
						supported
					</h4>
					<button onClick={() => inputRef.current?.click()}>
						Browse Files
					</button>
				</>
			) : (
				<div className="flex flex-col items-center">
					<div className="flex items-center gap-3 mt-4 rounded border border-gray-300">
						<img
							src={previewUrl!}
							alt={file.name}
							className="object-cover rounded shrink-0 border border-black/50 cursor-pointer"
							width={64}
						/>
						<div className="text-left text-sm min-w-0 py-5">
							<p className="font-medium truncate">{file.name}</p>
							<p className="text-xs text-gray-500">
								{(file.size / 1024).toFixed(1)} KB
							</p>
						</div>
						<button
							onClick={() => {
								setFile(null);
							}}
							className="group bg-red-600 py-7 px-5 hover:bg-red-200 duration-100 transition-all cursor-pointer active:scale-105 active:bg-red-500"
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								viewBox="0 0 24 24"
								width="24px"
								height="24px"
								className="group-hover:text-red-600 group-hover:fill-red-600 group-hover:-translate-y-0.1 transition-all duration-100 cursor-pointer group-hover:scale-115 group-active:fill-red-800 group-active:text-red-800"
							>
								<path
									id="XMLID_10_"
									// style={{fill:none,stroke:#000000,stroke-width:2,stroke-miterlimit:10}}
									className="fill-none stroke-current stroke-2 [stroke-miterlimit:10]"
									d="M21,4H3"
								/>
								<polygon points="15,3 15,4 9,4 9,3 10,2 14,2 " />
								<g>
									<polygon points="4.366,7 6.069,22 17.931,22 19.634,7 " />
								</g>
							</svg>
						</button>
					</div>
					<div className="block mt-15">
						<button
							onClick={() => {
								uploadFile(file);
							}}
							className="bg-blue-400 px-5 py-2.5  hover:bg-blue-500 cursor-pointer transition-all duration-200 hover:px-6 hover:py-3 absolute translate-x-[-50%] translate-y-[-50%]"
						>
							Upload
						</button>
					</div>
				</div>
			)}
		</div>
	);
}
