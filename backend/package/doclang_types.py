from typing import Annotated, Literal, Any
from pydantic import BaseModel, ConfigDict, Field
from pydantic import computed_field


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
    column_header: bool = False
    row_header: bool = False
    # orig: str

    @computed_field
    @property
    def end_row_offset_idx(self) -> int:
        return self.start_row_offset_idx + self.row_span

    @computed_field
    @property
    def end_col_offset_idx(self) -> int:
        return self.start_col_offset_idx + self.col_span


class TableData(BaseModel):
    table_cells: list[TableCellType]

    @computed_field
    @property
    def num_rows(self) -> int:
        return max((c.end_row_offset_idx for c in self.table_cells), default=0)

    @computed_field
    @property
    def num_cols(self) -> int:
        return max((c.end_col_offset_idx for c in self.table_cells), default=0)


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
    groups: list[dict[str, Any]] = Field(default_factory=list)
    pictures: list[dict[str, Any]] = Field(default_factory=list)
    pages: dict[int, PageType]
