const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const getHeaders = (token) => {
    const headers = {
        'Content-Type': 'application/json'
    };
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
};

export const api = {
    login: async (username, password) => {
        const response = await fetch(`${BASE_URL}/api/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Login failed');
        }

        return await response.json();
    },

    getTests: async (token) => {
        const response = await fetch(`${BASE_URL}/api/tests`, {
            headers: getHeaders(token)
        });

        if (!response.ok) {
            throw new Error('Failed to fetch tests');
        }

        return await response.json();
    },

    reportAudio: async (token, reportData) => {
        const response = await fetch(`${BASE_URL}/api/report-audio`, {
            method: 'POST',
            headers: getHeaders(token),
            body: JSON.stringify(reportData)
        });

        if (!response.ok) {
            throw new Error('Failed to submit report');
        }

        return await response.json();
    },

    getReports: async (token) => {
        const response = await fetch(`${BASE_URL}/api/reports`, {
            headers: getHeaders(token)
        });

        if (!response.ok) {
            throw new Error('Failed to fetch reports');
        }

        return await response.json();
    },


    getSignedUrl: async (token, path) => {
        // path should not start with /
        const cleanPath = path.startsWith('/') ? path.slice(1) : path;
        const response = await fetch(`${BASE_URL}/data/${cleanPath}?redirect=false`, {
            headers: getHeaders(token)
        });

        if (!response.ok) {
            throw new Error('Failed to get signed URL');
        }

        const data = await response.json();
        return data.url;
    },

    fetchData: async (token, path) => {
        // Used for fetching data.json
        const cleanPath = path.startsWith('/') ? path.slice(1) : path;
        // We can use the signed URL approach to get the file content
        // Or if the backend supports direct streaming with auth, we could do that.
        // But our backend redirects. So we can just fetch the endpoint, and fetch follows redirect.
        // BUT, fetch following redirect might lose the Authorization header if the domain changes (which it does, to S3).
        // S3 doesn't accept our JWT anyway. S3 needs the signature in the URL.
        // So we MUST get the signed URL first, then fetch that URL.

        const url = await api.getSignedUrl(token, cleanPath);
        const response = await fetch(url); // No auth header needed for signed URL

        if (!response.ok) {
            throw new Error('Failed to fetch data');
        }

        return await response.json();
    }
};

