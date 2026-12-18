import json
from typing import Literal


def dedoclingify(docling_json_path, output_path):
    
    output:dict[Literal["name","body","tables","pages"], str|dict] = {}
    with open(docling_json_path, "r") as f:
        docling_data = json.load(f)
        
    