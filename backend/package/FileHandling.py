import json
from typing import Any
from docling_core.types.doc.document import DoclingDocument

from .doclang_types import (
    Document,
    OrigType,
    PageType,
    ProvType,
    TableType,
    BodyType,
    TextType,
)

from pathlib import Path


def flatten_doclang(filename: Path):
    with open(filename, "r", encoding="utf-8") as f:
        data = json.load(f)

    document: dict[str, Any] = {}

    document["name"] = data.get("name", "")
    document["origin"] = OrigType.model_validate(data.get("origin", {}))
    document["pages"] = {
        page_no: PageType.model_validate(page)
        for page_no, page in data.get("pages", {}).items()
    }
    document["body"] = BodyType.model_validate(data.get("body", {}))

    texts = []
    for raw_text in data.get("texts", []):
        text = TextType.model_validate(raw_text)
        texts.append(text)

    document["texts"] = texts

    tables = []

    for raw_table in data.get("tables", []):
        # print(raw_table)
        table = TableType.model_validate(raw_table)
        tables.append(table)
        # for cell in raw_table.get("data", {}).get("table_cells", {}):

    document["tables"] = tables

    document["groups"] = data.get("groups", [])
    document["pictures"] = data.get("pictures", [])

    return Document.model_validate(document)
    # print(document["tables"])


def export_flattened_doclang(
    flattened_doclang: Document, output_path: Path, indent: int = 2
) -> Path:
    """Serialize a Document model to a JSON file and return the output path."""

    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(
        flattened_doclang.model_dump_json(by_alias=True, indent=indent),
        encoding="utf-8",
    )
    return output_path


def export_as_markdown(document:Document, export_path: Path):
    doc = DoclingDocument.model_validate(document)
    hidden = [
        item
        for item in [*doc.texts, *doc.tables]
        if item.content_layer == "invisible"
    ]
    if hidden:
        doc.delete_items(node_items=hidden)
        
    doc.save_as_markdown(export_path)


if __name__ == "__main__":
    print(flatten_doclang(Path("backend/package/test/output2.json")))
    print("--------------")
    # print(q)
