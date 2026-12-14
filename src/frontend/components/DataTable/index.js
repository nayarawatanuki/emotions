import { ActionButton } from '../ActionButton';
import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';

const Table = styled.table`
    width: auto;
    margin-top: 4%;
    text-align: start;

    .table-cell-label {
        display: none;
    }

    @media (max-width: 95rem) {
        &[data-compact-rows], &[data-compact-rows] tbody {
            display: block;
            width: 100%;
        }

        &[data-compact-rows] thead {
            position: absolute;
            inline-size: 1px;
            block-size: 1px;
            overflow: hidden;
            clip-path: inset(50%);
        }

        &[data-compact-rows] tbody > tr {
            display: block;
            margin-block-end: 0.75rem;
        }

        &[data-compact-rows].table td {
            display: block;
            text-align: start;
        }

        &[data-compact-rows] :is(input, img) {
            max-inline-size: 100%;
        }

        &[data-compact-rows] .table-cell-label {
            display: block;
            font-weight: 700;
        }
    }

    &.table th,
    &.table td {
        vertical-align: middle;
        overflow-wrap: normal;
        word-break: normal;
        hyphens: none;
    }
`;

const ScrollRegion = styled.div`
    position: relative;
    inline-size: 100%;
    max-inline-size: 100%;
    overflow-x: auto;

    &:focus-visible {
        outline-offset: -3px;
    }

    .btn {
        min-inline-size: 24px;
        min-block-size: 24px;
    }

`;

const Pagination = styled.nav`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
`;

export function DataCell({ label, children }) {
    return (
        <td role="cell">
            <span className="table-cell-label" aria-hidden="true">{label}</span>
            {children}
        </td>
    );
}

const pageSize = 10;

export default function DataTable({ title, columns, rows, renderRow, loading, error, emptyMessage, pagination = null, compactRows = false }) {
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

    const pages = Math.max(1, Math.ceil(rows.length / pageSize));
    const page = Math.min(requestedPage, pages);
    if (!loading && !error && page !== requestedPage) setPage(page);

    if (!hasRows) {
        return <p role={error ? 'alert' : 'status'}>{loading ? 'Carregando…' : error || emptyMessage}</p>;
    }

    const start = (page - 1) * pageSize;
    const controls = pagination ?? {
        page,
        busy: false,
        hasNext: page < pages,
        previous: () => setPage(Math.max(1, page - 1)),
        next: () => setPage(Math.min(pages, page + 1)),
    };
    return (
        <>
            <ScrollRegion className="table-responsive" role="region" aria-label={title}
                ref={scrollRegion} tabIndex={hasHorizontalOverflow ? 0 : undefined}>
            <Table className="table table-selectable" role="table" data-compact-rows={compactRows || undefined}>
                <caption className="sr-only" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>{title}</caption>
                <thead role="rowgroup">
                    <tr role="row">
                        {columns.map((column) => (
                            <th role="columnheader" key={column} scope="col">
                                {column === 'Ações' ? <span className="sr-only">{column}</span> : column}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody role="rowgroup">{(pagination ? rows : rows.slice(start, start + pageSize)).map(renderRow)}</tbody>
            </Table>
            </ScrollRegion>
            {(controls.page > 1 || controls.hasNext) && (
                <Pagination aria-label={`Paginação de ${title}`}>
                    <ActionButton type="button" className="btn btn-outline-info" aria-disabled={controls.busy || controls.page === 1}
                        onClick={controls.previous}>Anterior</ActionButton>
                    <span role="status" aria-atomic="true">{pagination ? `Página ${controls.page}` : `Página ${page} de ${pages}`}</span>
                    <ActionButton type="button" className="btn btn-outline-info" aria-disabled={controls.busy || !controls.hasNext}
                        onClick={controls.next}>Próxima</ActionButton>
                </Pagination>
            )}
        </>
    );
}
