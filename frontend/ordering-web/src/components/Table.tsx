import React from 'react'


type Col<T> = {
key: keyof T | string;
header: string;
render?: (row: T) => React.ReactNode;
}


export default function Table<T extends { id: number }>({ columns, data }: { columns: Col<T>[]; data: T[] }) {
return (
<div className="overflow-x-auto rounded-lg border bg-white shadow">
<table className="min-w-full text-left text-sm">
<thead className="bg-gray-100 text-gray-700">
<tr>
{columns.map((c) => (
<th key={String(c.key)} className="px-4 py-2 font-semibold">{c.header}</th>
))}
</tr>
</thead>
<tbody>
{data.map((row) => (
<tr key={row.id} className="border-t hover:bg-gray-50">
{columns.map((c) => (
<td key={String(c.key)} className="px-4 py-2">
{c.render ? c.render(row) : (row as any)[c.key]}
</td>
))}
</tr>
))}
</tbody>
</table>
</div>
)
}