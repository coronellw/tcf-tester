import { useState, useEffect } from 'react';
import { useAtomValue } from 'jotai';
import { authTokenAtom } from '../store/auth';
import { api } from '../services/api';

export default function ProtectedMedia({ src, type, alt, className, controls, children }) {
    const [signedUrl, setSignedUrl] = useState(null);
    const [error, setError] = useState(false);
    const token = useAtomValue(authTokenAtom);

    useEffect(() => {
        let mounted = true;

        const fetchUrl = async () => {
            try {
                // src is like /data/written/test_1/images/q_1.webp
                // api.getSignedUrl expects path without leading /
                const url = await api.getSignedUrl(token, src);
                if (mounted) {
                    setSignedUrl(url);
                }
            } catch (err) {
                console.error('Error loading media:', src, err);
                if (mounted) {
                    setError(true);
                }
            }
        };

        if (src && token) {
            fetchUrl();
        }

        return () => {
            mounted = false;
        };
    }, [src, token]);

    if (error) {
        return <div className="text-red-500 text-xs">Failed to load media</div>;
    }

    if (!signedUrl) {
        return <div className="animate-pulse bg-gray-200 rounded h-full w-full min-h-[100px]"></div>;
    }

    if (type === 'img') {
        return <img src={signedUrl} alt={alt} className={className} />;
    }

    if (type === 'audio') {
        return (
            <audio src={signedUrl} className={className} controls={controls}>
                {children}
            </audio>
        );
    }

    return null;
}
