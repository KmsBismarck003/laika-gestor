/**
 * Utility to generate full image URLs
 * Handles local vs server paths
 */
export const getImageUrl = (path) => {
    if (!path) return 'https://placehold.co/400x200?text=No+Image';

    // Construct backend base URL based on current window location
    const protocol = typeof window !== 'undefined' ? window.location.protocol : 'http:';
    const hostname = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
    const port = '8000';
    const baseUrl = `${protocol}//${hostname}:${port}`;

    // Self-healing: if the path has double /api/api/, fix it first
    let cleanPath = path;
    if (typeof cleanPath === 'string') {
        cleanPath = cleanPath.replace('/api/api/', '/api/');

        // If it's already an absolute URL (http/https), blob, or inline data URI, return as is
        if (
            cleanPath.startsWith('http') ||
            cleanPath.startsWith('https') ||
            cleanPath.startsWith('blob:') ||
            cleanPath.startsWith('data:')
        ) {
            return cleanPath;
        }

        // Serve uploaded files through Pilgrim Gateway (:8000/uploads/...) so decoupled port 3020 resolves them reliably
        const uploadIndex = cleanPath.indexOf('uploads/');
        if (uploadIndex !== -1) {
            return `${baseUrl}/${cleanPath.substring(uploadIndex)}`;
        }
    }

    // Ensure path starts with /
    const finalCleanPath = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;

    return `${baseUrl}${finalCleanPath}`;
};
