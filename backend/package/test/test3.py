from pathlib import Path
from docling_core.types.doc.base import DoclingDocument

# 1. Load the Docling JSON file
json_path = Path("document.json")
doc = DoclingDocument.model_validate_json(json_path.read_text(encoding="utf-8"))

# 2. Export to Markdown
markdown_text = doc.export_to_markdown()

# 3. Save or print the result
Path("document.md").write_text(markdown_text, encoding="utf-8")
