from pathlib import Path

import os
import uuid
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
from docling_core.types.doc.document import DoclingDocument
from package.OCR import OCR
from package.ImageProcessing import ImageProcessor
from package.FileHandling import (
    flatten_doclang,
    export_flattened_doclang,
    export_as_markdown,
)
from request_types import StartParseRequest, PayloadData
from fastapi.staticfiles import StaticFiles
from package.doclang_types import Document
import json

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173"])
BASE_DIR = Path("./backend/upload").resolve()
ALLOWED = {".json": "application/json", ".md": "text/markdown"}

app.mount("/uploads", StaticFiles(directory=BASE_DIR), name="uploads")


@app.get("/api/health")
def health_check():
    return {"status": "running"}


@app.post("/api/upload-file")
async def upload_file(
    file: UploadFile = File(...),
    session_id: str = "",
):

    if not file.filename:
        raise HTTPException(status_code=400, detail="No file uploaded")

    if session_id == "":
        raise HTTPException(status_code=400, detail="Session ID is required")

    filename = Path(file.filename).name
    if not filename or filename in {".", ".."}:
        raise HTTPException(status_code=400, detail="Invalid filename")

    base_path = BASE_DIR.resolve()
    session_path = (BASE_DIR / session_id).resolve()
    if base_path not in session_path.parents:
        raise HTTPException(status_code=400, detail="Invalid session ID")

    try:
        session_path.mkdir(parents=True, exist_ok=True)
        contents = await file.read()
        destination = session_path / filename
        destination.write_bytes(contents)
    except OSError as exc:
        raise HTTPException(status_code=500, detail="Unable to save file") from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail="Unable to process file") from exc

    file_size = len(contents)

    return {
        "filename": filename,
        "content_type": file.content_type,
        "file_size": file_size,
    }


@app.get("/api/start-session")
def start_session():
    session_id = str(uuid.uuid4())
    session_path = BASE_DIR / session_id
    session_path.mkdir(parents=True, exist_ok=True)
    return {"SessionID": str(session_id)}


@app.post("/api/start-parse")
def start_parse(ParseParams: StartParseRequest):
    if not ParseParams.session_id:
        raise HTTPException(status_code=400, detail="Session ID is required")

    converter = OCR(
        detect_formula=ParseParams.detect_formula,
        detect_table_structure=ParseParams.detect_table_structure,
        lang_list=ParseParams.lang_list,
    )

    session_path = BASE_DIR / ParseParams.session_id

    input_file_path = session_path / ParseParams.filename
    temp_output_file_path = session_path / "output_temp.json"
    final_output_file_path = session_path / "output.json"

    if not session_path.exists() or not session_path.is_dir():
        raise HTTPException(status_code=400, detail="Invalid session ID")

    try:
        converter.convert_document(
            file_path=str(input_file_path), output_json_path=str(temp_output_file_path)
        )

        image_processor = ImageProcessor(
            sessionID=ParseParams.session_id,
            filename=ParseParams.filename,
            folder_path=session_path,
            json_path=temp_output_file_path,
        )

        image_processor.process_image()

        doc = flatten_doclang(filename=temp_output_file_path)
        final_output_file_path = export_flattened_doclang(
            flattened_doclang=doc, output_path=final_output_file_path
        )

        return {
            "message": "Document conversion successful",
            "output_file": str(final_output_file_path),
        }
    except Exception as exc:
        raise HTTPException(
            status_code=500, detail="Error during document conversion"
        ) from exc


# @app.post("/api/update-json")
# def update_json():


@app.post("/api/generate-files")
def generate_files(payload_data: PayloadData):
    session_id = payload_data.session_id
    doc = payload_data.doc

    if not session_id:
        raise HTTPException(status_code=400, detail="Session ID is required")

    session_path = BASE_DIR / session_id
    output_json_path = session_path / f"{payload_data.filename}.json"
    output_md_path = session_path / f"{payload_data.filename}.md"
    print(f"Output JSON Path: {output_json_path}")

    if not session_path.exists() or not session_path.is_dir():
        raise HTTPException(status_code=400, detail="Invalid session ID")

    try:
        data = doc.model_dump(by_alias=True)
        doclang_doc = DoclingDocument.model_validate(data)
        hidden = [
            item
            for item in [*doclang_doc.texts, *doclang_doc.tables]
            if item.content_layer == "invisible"
        ]

        if hidden:
            doclang_doc.delete_items(node_items=hidden)

        doclang_doc.save_as_markdown(output_md_path)
        doclang_doc.save_as_json(output_json_path)

        return {
            "message": "JSON update successful",
            "json": str(output_json_path),
            "md": str(output_md_path),
        }
    except Exception as exc:
        raise HTTPException(
            status_code=500, detail=f"Error during JSON update: {exc}"
        ) from exc


@app.get("/download/{session_id}/{filename}")
def download_file(session_id: str, filename: str):
    path = (BASE_DIR / session_id / filename).resolve()

    if (
        not path.is_relative_to(BASE_DIR)
        or path.suffix not in ALLOWED
        or not path.is_file()
    ):
        raise HTTPException(status_code=404, detail="File not found")

    return FileResponse(path, media_type=ALLOWED[path.suffix], filename=path.name)
