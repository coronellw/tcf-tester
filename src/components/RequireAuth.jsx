import { useAtomValue } from 'jotai';
import { Navigate, useLocation } from 'react-router-dom';
import { isAuthenticatedAtom } from '../store/auth';

export default function RequireAuth({ children }) {
    const isAuthenticated = useAtomValue(isAuthenticatedAtom);
    const location = useLocation();

    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return children;
}
