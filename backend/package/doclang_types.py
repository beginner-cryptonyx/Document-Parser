from typing import Annotated, Literal
from pydantic import BaseModel, ConfigDict, Field


class BBox(BaseModel):
    l: float
    t: float
    r: float
    b: float
    coord_origin: Literal["TOPLEFT"] = "TOPLEFT"


class ProvType(BaseModel):
    page_no: int
    bbox: BBox
    charspan: Annotated[list[int], Field(min_length=2, max_length=2)]


class RefType(BaseModel):
    model_config = ConfigDict(populate_by_name=True)
    ref: str = Field(alias="$ref")


class PageSize(BaseModel):
    width: float
    height: float


class PageType(BaseModel):
    page_no: int
    size: PageSize


# Document structure types


class OrigType(BaseModel):
    mimetype: str
    binary_hash: str | int
    filename: str


class BodyType(BaseModel):
    self_ref: str
    children: list[RefType]
    content_layer: str


class TextType(BaseModel):
    model_config = ConfigDict(extra="allow")
    self_ref: str
    parent: RefType
    children: list[RefType]
    content_layer: str
    label: str
    prov: list[ProvType]
    text: str
    orig: str


class TableCellType(BaseModel):
    id: str | None = Field(default=None, exclude=True)
    bbox: BBox
    row_span: int = Field(ge=1)
    col_span: int = Field(ge=1)
    start_row_offset_idx: int = Field(ge=0)
    start_col_offset_idx: int = Field(ge=0)
    text: str
    # orig: str


class TableData(BaseModel):
    table_cells: list[TableCellType]


class TableType(BaseModel):
    model_config = ConfigDict(extra="allow")
    self_ref: str
    parent: RefType
    children: list[RefType]
    content_layer: str
    label: str
    prov: list[ProvType]
    data: TableData


class Document(BaseModel):
    model_config = ConfigDict(extra="ignore")
    name: str
    origin: OrigType
    body: BodyType
    texts: list[TextType]
    tables: list[TableType]
    pages: dict[int, PageType]
