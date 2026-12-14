import { ActionButton } from '../ActionButton';
import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';

import { Table } from '../../global/styles/card';

const ScrollRegion = styled.div`
    position: relative;
    max-inline-size: 100%;
    overflow-x: auto;

    &:focus-visible {
        outline-offset: -3px;
    }
`;

const Pagination = styled.nav`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    margin-block-start: 1rem;
`;

export function DataRow({ columns, cells }) {
    return (
        <tr role="row">
            {columns.map(({ key, label, className }) => (
                <td key={key} className={className} role="cell">
                    <span className="legacy-cell-label" aria-hidden="true">{label}</span>
                    {cells[key]}
                </td>
            ))}
        </tr>
    );
}

export default function DataTable({
    title, columns, rows, renderRow, variant = 'record', pageSize = 10,
    loading = false, error = '', pagination = null, emptyMessage = 'Nenhum registro encontrado.',
}) {
    const [requestedPage, setPage] = useState(1);
    const scrollRegion = useRef(null);
    const [hasHorizontalOverflow, setHasHorizontalOverflow] = useState(false);
    const hasRows = !loading && !error && rows.length > 0;

    useEffect(() => {
        if (!hasRows) return;

        const region = scrollRegion.current;
        const updateOverflow = () => setHasHorizontalOverflow(region.scrollWidth > region.clientWidth);
        const observer = new ResizeObserver(updateOverflow);
        observer.observe(region);
        observer.observe(region.firstElementChild);
        updateOverflow();

        return () => observer.disconnect();
    }, [hasRows]);

    const pageCount = pageSize ? Math.max(1, Math.ceil(rows.length / pageSize)) : 1;
    const page = Math.min(requestedPage, pageCount);

    if (!loading && !error && requestedPage !== page) setPage(page);

    const start = pageSize ? (page - 1) * pageSize : 0;
    const visibleRows = pageSize && !pagination ? rows.slice(start, start + pageSize) : rows;

    if (!hasRows) {
        return <p role={error ? 'alert' : 'status'}>{loading ? 'Carregando…' : error || emptyMessage}</p>;
    }

    const controls = pagination ?? {
        page,
        busy: false,
        hasNext: page < pageCount,
        previous: () => setPage(Math.max(1, page - 1)),
        next: () => setPage(Math.min(pageCount, page + 1)),
    };
    return (
        <>
            <ScrollRegion role="region" aria-label={title}
                ref={scrollRegion} tabIndex={hasHorizontalOverflow ? 0 : -1}>
                <Table className={`table legacy-${variant}-table`} role="table">
                    <caption className="sr-only">{title}</caption>
                    <thead role="rowgroup">
                        <tr role="row">
                            {columns.map(({ key, label }) => (
                                <th key={key} role="columnheader" scope="col">{label}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody role="rowgroup">
                        {visibleRows.map((row) => renderRow
                            ? renderRow(row, columns)
                            : <DataRow key={row.id} columns={columns} cells={row} />)}
                    </tbody>
                </Table>
            </ScrollRegion>
            {(controls.page > 1 || controls.hasNext) && (
                <Pagination aria-label={`Paginação de ${title}`}>
                    <ActionButton appearance="custom" type="button" className="btn" aria-disabled={controls.busy || controls.page === 1}
                        onClick={controls.previous}>Anterior</ActionButton>
                    <span role="status" aria-atomic="true">{pagination ? `Página ${controls.page}` : `Página ${page} de ${pageCount} · ${start + 1}–${start + visibleRows.length} de ${rows.length}`}</span>
                    <ActionButton appearance="custom" type="button" className="btn" aria-disabled={controls.busy || !controls.hasNext}
                        onClick={controls.next}>Próxima</ActionButton>
                </Pagination>
            )}
        </>
    );
}
