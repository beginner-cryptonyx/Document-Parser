import { useEffect, useState } from "react";

export interface ViewFileProps {
	file: { type: "image"; src: string } | { type: "pdf"; pdf: File };
}

export default function ViewFile({ file }: ViewFileProps) {


	return (
		<div>
			<div>
				{/* Render Image */}
				{file.type === "image" && (
					<img
						src={file.src}
						alt={file.src}
						style={{
							maxWidth: "100%",
							maxHeight: "600px",
							objectFit: "contain",
						}}
					/>
				)}

				{/* Render PDF
				{file.type === "pdf" && (
					<iframe
						src={File}
						title={file.name}
						style={{
							width: "100%",
							height: "600px",
							border: "none",
						}}
					/>
				)} */}
			</div>
		</div>
	);
}
