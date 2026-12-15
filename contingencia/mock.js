import api from './frontend/services/api';
import legacyDemoData from './demo-data/legacy.json';
import tccDemoData from './demo-data/tcc.json';

const media = new URL('/emotions/contingencia/media/', window.location.origin).href;
const version = import.meta.env.BASE_URL === '/emotions/demos/tcc/' ? 'tcc' : 'legacy';
const fallback = normalizeDemoData(version === 'tcc' ? tccDemoData : legacyDemoData);
const progressKey = `emotions:demo:${version}:progress:v1`;
let localRecords = new Map();
let canPersistProgress = true;

function readRecords() {
    if (!canPersistProgress) return localRecords;
    try {
        localRecords = new Map(JSON.parse(localStorage.getItem(progressKey) ?? '[]'));
    } catch {
        return localRecords;
    }
    return localRecords;
}

function saveRecord(records, id, result) {
    records.set(id, result);
    if (!canPersistProgress) return;
    try {
        localStorage.setItem(progressKey, JSON.stringify([...records]));
    } catch {
        canPersistProgress = false;
    }
}
let role;
let demoData = fallback;
let activeKidId;
let selectedDemoData;

function mediaUrl(value) {
    if (typeof value !== 'string') return null;
    if (/^\/activityImage\/emotions-(?:disney-frame|demo-reward)-[a-z-]+\.webp$/.test(value)) {
        return new URL(value.split('/').pop(), media).href;
    }
    const parsed = new URL(value, media);
    const pagesMedia = 'https://nayarawatanuki.github.io/emotions/contingencia/media/';
    if (!parsed.href.startsWith(media) && !parsed.href.startsWith(pagesMedia)) return null;
    return /\.(jpg|png|webp)$/.test(parsed.pathname) ? new URL(parsed.pathname.split('/').pop(), media).href : null;
}

function normalizeDemoData(data) {
    if (!Array.isArray(data.profiles) || !Array.isArray(data.activities) ||
        !Array.isArray(data.rewards) || !Array.isArray(data.results) ||
        !data.profiles.some(profile => profile.user === 'crianca-demo') || !data.activities.length) {
        return null;
    }
    const profiles = data.profiles.map(profile => ({ ...profile, photo: mediaUrl(profile.photo) }));
    const activities = data.activities.map(activity => ({ ...activity, image: mediaUrl(activity.image) }));
    const rewards = data.rewards.map(reward => ({ ...reward, photo: mediaUrl(reward.photo) }));
    const invalidActivity = activities.some(activity => {
        const choices = [activity.response1, activity.response2, activity.response3];
        return !activity.image || new Set(choices).size !== choices.length ||
            choices.filter(choice => choice === activity.emotion).length !== 1;
    });
    if (invalidActivity || rewards.some(reward => !reward.photo)) return null;
    return { profiles, activities, rewards, results: data.results };
}

async function loadDemoData() {
    try {
        const endpoint = 'https://btpfmbtlrabizqtstnkf.supabase.co/functions/v1/emotions-demo-catalog/';
        const response = await fetch(endpoint + version, {
            credentials: 'omit', signal: AbortSignal.timeout(4500),
        });
        return response.ok ? normalizeDemoData(await response.json()) ?? fallback : fallback;
    } catch {
        return fallback;
    }
}

function accessibleProfile(id) {
    return demoData.profiles.find(profile => profile.id === id && (role === 'professional' || id === activeKidId));
}

function fail(status, config) {
    throw Object.assign(new Error('Requisição indisponível nesta demonstração.'), { response: { status, config } });
}

function getActivity(activity, records) {
    return records.has(activity.id) ? { ...activity, status: 'realizada' } : activity;
}

api.defaults.adapter = async (config) => {
    const { method, url } = config;
    const respond = (data, status = 200) => ({ data, status, statusText: String(status), headers: {}, config });
    if (method === 'get' && url === '/api/demo/profiles') {
        selectedDemoData = await loadDemoData();
        return respond(selectedDemoData.profiles.map(({ id, name, user }) => ({
            id, name, original: user === 'crianca-demo',
        })));
    }
    if (method === 'post' && url === '/api/demo/session') {
        const payload = JSON.parse(config.data);
        if (!['professional', 'child'].includes(payload.role)) fail(400, config);
        demoData = (payload.role === 'child' && selectedDemoData) || await loadDemoData();
        selectedDemoData = undefined;
        const kid = payload.role === 'child' && payload.profileId !== undefined
            ? demoData.profiles.find(profile => profile.id === payload.profileId)
            : demoData.profiles.find(profile => profile.user === 'crianca-demo');
        if (!kid) fail(404, config);
        role = payload.role;
        activeKidId = kid.id;
        return respond({ id: kid.id, name: kid.name });
    }
    if (method === 'post' && url === '/logout') {
        role = undefined;
        return respond(null, 204);
    }
    if (!role) fail(401, config);
    const records = readRecords();
    if (method === 'get' && url === '/api/kids' && role === 'professional') return respond(demoData.profiles);
    if (method === 'get' && url === '/api/administrators' && role === 'professional') return respond([]);
    const profileRoute = /^\/api\/kids\/(\d+)(?:\/(activities|activity-results))?$/.exec(url);
    if (method === 'get' && profileRoute) {
        const profile = accessibleProfile(Number(profileRoute[1]));
        if (!profile) fail(404, config);
        if (!profileRoute[2]) return respond(profile);
        const activities = demoData.activities.filter(activity => activity.kid_id === profile.id);
        if (profileRoute[2] === 'activities') return respond(activities.map(activity => getActivity(activity, records)));
        const ids = new Set(activities.map(activity => activity.id));
        return respond([...demoData.results, ...records.values()].filter(result => ids.has(result.activity_id)));
    }

    const route = /^\/api\/activities\/(\d+)(?:\/(rewards|results))?$/.exec(url);
    const activity = route && demoData.activities.find(item => item.id === Number(route[1]) && accessibleProfile(item.kid_id));
    if (!activity) fail(method === 'get' ? 404 : 403, config);
    const endpoint = route[2];
    if (method === 'get' && !endpoint) return respond(getActivity(activity, records));
    if (method === 'get' && endpoint === 'rewards') return respond(demoData.rewards.filter(reward => reward.activity_id === activity.id));
    if (method === 'post' && endpoint === 'results' && role === 'child') {
        const { response, tries, time } = JSON.parse(config.data);
        if (getActivity(activity, records).status === 'realizada') fail(409, config);
        if (![activity.response1, activity.response2, activity.response3].includes(response) ||
            !Number.isSafeInteger(tries) || tries < 1 || !Number.isSafeInteger(time) || time < 0) fail(400, config);
        const result = { id: -activity.id, activity_id: activity.id, response, tries, time };
        saveRecord(records, activity.id, result);
        return respond(result, 201);
    }
    return fail(method === 'get' ? 404 : 403, config);
};
