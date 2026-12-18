import json
from typing import Any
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

# def update_json(json_path_input, json_path_output, new_data: list[dict]):
#     update_ids = {item["id"]: item for item in new_data}

#     with open(json_path_input, "r", encoding="utf-8") as f:
#         data = json.load(f)

#     # Update the data with new_data

#     for item in data["texts"]:
#         print(f"Processing item with id: {item.get('self_ref')}")
#         item_id = item.get("self_ref")

#         if item_id in update_ids.keys():
#             update_object = update_ids[item_id]

#             item["prov"] = [
#                 {
#                     "page_no": 1,
#                     "bbox": {
#                         "left": update_object["left"],
#                         "top": update_object["top"],
#                         "right": update_object["right"],
#                         "bottom": update_object["bottom"],
#                     },
#                     "charspan": [0, len(update_object["text"])],
#                 }
#             ]
#             item["text"] = update_object["text"]

#     with open(json_path_output, "w", encoding="utf-8") as f:
#         json.dump(data, f, ensure_ascii=False, indent=4)


def flatten_doclang(filename: Path):
    with open(filename, "r", encoding="utf-8") as f:
        data = json.load(f)

    document: dict[str, Any] = {}

    # print(data.keys())
    # print(data["name"])
    # print(data["origin"])
    # print(data["pages"])
    # print(data["body"])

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




if __name__ == "__main__":
    print(flatten_doclang(Path("backend/package/test/output2.json")))
    print("--------------")
    # print(q)
