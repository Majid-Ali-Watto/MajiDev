// The majidev-backend service (its own repository, deployed on Vercel), e.g. https://majidev-backend.vercel.app
export const API_URL = import.meta.env.VITE_API_URL?.replace(/\/+$/, "");
