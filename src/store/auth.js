import { atom } from 'jotai';
import { atomWithStorage } from 'jotai/utils';
import { jwtDecode } from 'jwt-decode';

// Persist token in localStorage
export const authTokenAtom = atomWithStorage('tcf_auth_token', null);

// Derived atom to get user info from token
export const userAtom = atom((get) => {
    const token = get(authTokenAtom);
    if (!token) return null;
    try {
        return jwtDecode(token);
    } catch (e) {
        return null;
    }
});

// Derived atom to check if authenticated
export const isAuthenticatedAtom = atom((get) => {
    const token = get(authTokenAtom);
    if (!token) return false;
    try {
        const decoded = jwtDecode(token);
        // Check expiration
        if (decoded.exp * 1000 < Date.now()) {
            return false;
        }
        return true;
    } catch (e) {
        return false;
    }
});
