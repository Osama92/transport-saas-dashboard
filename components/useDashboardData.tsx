import { useState, useEffect } from 'react';

type Fetcher = () => Promise<any>;
type Fetchers = { [key: string]: Fetcher };

export const useDashboardData = (fetchers: Fetchers) => {
    const [data, setData] = useState<any>({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadAllData = async () => {
            try {
                setLoading(true);
                setError(null);
                
                const keys = Object.keys(fetchers);
                const promises = Object.values(fetchers).map(fetcher => fetcher());
                
                const results = await Promise.all(promises);
                
                const newData = keys.reduce((acc, key, index) => {
                    acc[key] = results[index];
                    return acc;
                }, {} as any);
                
                setData(newData);

            } catch (err) {
                setError("Failed to load dashboard data. Please try again later.");
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        loadAllData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // Fetchers are stable, so we only run this on mount.

    return { data, loading, error };
};
