import { toPercentStyle } from "./Geometry";
import type { Table } from "./types";

interface TableBoundingBoxProps {
    table: Table;
    scale: number;
    imageWidth: number;
    imageHeight: number;
}

export default function TableBoundingBox({ table, scale, imageWidth, imageHeight }: TableBoundingBoxProps) {
    return (
        <div
            className="absolute border-2 border-blue-500"
            style={{...toPercentStyle(table, imageWidth, imageHeight), zIndex: 10}}
        >
            table
        </div>
    );
}