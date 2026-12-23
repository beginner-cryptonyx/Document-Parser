from pydantic import BaseModel
from ruamel.yaml import Any

from package.doclang_types import Document


class StartParseRequest(BaseModel):
    session_id: str
    filename: str
    lang_list: list[str] | None = None
    detect_table_structure: bool = True
    detect_formula: bool = True


class PayloadData(BaseModel):
    session_id: str
    filename:str
    doc: Document
