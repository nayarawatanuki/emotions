import { useEffect, useState } from 'react';
import api from '../api';

export default function useKidDirectory(endpoint) {
    const [kids, setKids] = useState([]);
    const [cursors, setCursors] = useState([0]);
    const [nextCursor, setNextCursor] = useState(null);
    const [serverPagination, setServerPagination] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [revision, setRevision] = useState(0);
    const cursor = cursors.at(-1);

    useEffect(() => {
        const request = new AbortController();

        api.get(endpoint, { params: { after: cursor }, signal: request.signal })
            .then(({ data }) => {
                if (request.signal.aborted) return;
                const localRows = Array.isArray(data);
                if (!localRows && data.items.length === 0 && cursor !== 0) {
                    setCursors((previous) => previous.slice(0, -1));
                    return;
                }
                setKids(localRows ? data : data.items);
                setNextCursor(localRows ? null : data.nextCursor);
                setServerPagination(!localRows);
            })
            .catch(() => {
                if (!request.signal.aborted) setError('Não foi possível carregar as fichas.');
            })
            .finally(() => {
                if (!request.signal.aborted) setLoading(false);
            });

        return () => request.abort();
    }, [endpoint, cursor, revision]);

    function changePage(next) {
        if (loading) return;
        setLoading(true);
        setError('');
        setCursors(next);
    }

    function removeKid(id) {
        if (!serverPagination) {
            setKids((previous) => previous.filter((kid) => kid.id !== id));
            return;
        }
        setLoading(true);
        setError('');
        if (kids.length === 1 && kids[0].id === id && cursors.length > 1) {
            setCursors(cursors.slice(0, -1));
        } else {
            setRevision((value) => value + 1);
        }
    }

    const pagination = serverPagination ? {
        page: cursors.length,
        hasNext: nextCursor !== null,
        busy: loading,
        previous: () => {
            if (cursors.length > 1) changePage(cursors.slice(0, -1));
        },
        next: () => {
            if (nextCursor !== null) changePage([...cursors, nextCursor]);
        },
    } : null;

    return { kids, setKids, loading, error, pagination, removeKid };
}
