import Axios from 'axios';

const defaultApiOrigin = process.env.REACT_APP_SAME_ORIGIN === 'true'
    ? window.location.origin
    : 'http://localhost:3000';

const api = Axios.create({
    baseURL: process.env.REACT_APP_LEGACY_API_URL || defaultApiOrigin,
    withCredentials: process.env.REACT_APP_DEMO_MODE === 'true',
})

export default api;

export function legacyMediaUrl(value) {
    return typeof value === 'string' && /^\/(kidPhoto|activityImage)\//.test(value)
        ? new URL(value, api.defaults.baseURL).href
        : value;
}
