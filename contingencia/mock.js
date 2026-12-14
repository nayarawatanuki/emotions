import api from './frontend/services/api';

const media = new URL('../media/', new URL(import.meta.env.BASE_URL, window.location.origin)).href;
const fallbackKid = {
    id: 1, name: 'Criança', user: 'crianca-demo', photo: media + 'video-avatar.jpg',
    treatment: 'Sim', rate: 'Leve', birth: '2018-01-01', parent: 'Responsável',
    note: 'Registro fictício para demonstração.',
};
const fallbackActivities = [
    { id: 1, name: 'Reconhecendo emoções', emotion: 'Alegria', response1: 'Medo', response2: 'Alegria', response3: 'Raiva', image: media + 'activity.png', image_description: 'Ilustração de demonstração com cores vivas.', status: 'Não realizada' },
    { id: 2, name: 'Identificando alegria', emotion: 'Alegria', response1: 'Tristeza', response2: 'Alegria', response3: 'Surpresa', image: media + 'activity.png', image_description: 'Ilustração de demonstração com cores vivas.', status: 'realizada' },
    { id: 3, name: 'Atividade 1', emotion: 'Raiva', response1: 'Alegria', response2: 'Medo', response3: 'Raiva', image: media + 'hulk.jpg', image_description: 'Hulk com as sobrancelhas franzidas e a boca aberta, como se estivesse gritando.', status: 'Não realizada' },
].map(activity => ({ ...activity, kid_id: fallbackKid.id }));
const fallbackRewards = [
    ['reward.png', 'Parabéns por explorar as emoções!'],
    ['reward-completed.png', 'Parabéns por reconhecer a alegria!'],
    ['recompensa.jpg', 'Olá, eu sou a raiva!'],
].map(([file, message], index) => ({ id: index + 1, activity_id: index + 1, photo: media + file, message }));

const records = new Map();
let role;
const fallback = {
    profiles: [fallbackKid], activities: fallbackActivities, rewards: fallbackRewards,
    results: [{ id: 1, activity_id: 2, response: 'Alegria', tries: 1, time: '8' }],
};
let catalog = fallback;
let activeKidId;

function mediaUrl(value) {
    if (typeof value !== 'string') return null;
    if (/^\/activityImage\/emotions-(?:disney-frame|demo-reward)-[a-z-]+\.webp$/.test(value)) {
        return new URL(value.split('/').pop(), media).href;
    }
    const parsed = new URL(value, media);
    return parsed.href.startsWith(media) && /\.(jpg|png|webp)$/.test(parsed.pathname)
        ? parsed.href : null;
}

async function loadCatalog() {
    try {
        const version = import.meta.env.BASE_URL.includes('/tcc/') ? 'tcc' : 'legacy';
        const endpoint = 'https://btpfmbtlrabizqtstnkf.supabase.co/functions/v1/emotions-demo-catalog/';
        const response = await fetch(endpoint + version, {
            credentials: 'omit', signal: AbortSignal.timeout(4500),
        });
        if (!response.ok) return fallback;
        const data = await response.json();
        if (!Array.isArray(data.profiles) || !Array.isArray(data.activities) ||
            !Array.isArray(data.rewards) || !Array.isArray(data.results) ||
            !data.profiles.some(profile => profile.user === 'crianca-demo') || !data.activities.length) {
            return fallback;
        }
        const profiles = data.profiles.map(profile => ({ ...profile, photo: mediaUrl(profile.photo) }));
        const activities = data.activities.map(activity => ({ ...activity, image: mediaUrl(activity.image) }));
        const rewards = data.rewards.map(reward => ({ ...reward, photo: mediaUrl(reward.photo) }));
        if (activities.some(activity => !activity.image) || rewards.some(reward => !reward.photo)) return fallback;
        return { profiles, activities, rewards, results: data.results };
    } catch {
        return fallback;
    }
}

function accessibleProfile(id) {
    return catalog.profiles.find(profile => profile.id === id && (role === 'professional' || id === activeKidId));
}

function fail(status, config) {
    throw Object.assign(new Error('Requisição indisponível nesta demonstração.'), { response: { status, config } });
}

function getActivity(activity) {
    return records.has(activity.id) ? { ...activity, status: 'realizada' } : activity;
}

api.defaults.adapter = async (config) => {
    const { method, url } = config;
    const respond = (data, status = 200) => ({ data, status, statusText: String(status), headers: {}, config });
    if (method === 'post' && url === '/api/demo/session') {
        const payload = JSON.parse(config.data);
        if (!['professional', 'child'].includes(payload.role)) fail(400, config);
        catalog = await loadCatalog();
        role = payload.role;
        const kid = catalog.profiles.find(profile => profile.user === 'crianca-demo');
        activeKidId = kid.id;
        records.clear();
        return respond({ id: kid.id, name: kid.name });
    }
    if (method === 'post' && url === '/logout') {
        role = undefined;
        records.clear();
        return respond(null, 204);
    }
    if (!role) fail(401, config);
    if (method === 'get' && url === '/api/kids' && role === 'professional') return respond(catalog.profiles);
    if (method === 'get' && url === '/api/administrators' && role === 'professional') return respond([]);
    const profileRoute = /^\/api\/kids\/(\d+)(?:\/(activities|activity-results))?$/.exec(url);
    if (method === 'get' && profileRoute) {
        const profile = accessibleProfile(Number(profileRoute[1]));
        if (!profile) fail(404, config);
        if (!profileRoute[2]) return respond(profile);
        const activities = catalog.activities.filter(activity => activity.kid_id === profile.id);
        if (profileRoute[2] === 'activities') return respond(activities.map(getActivity));
        const ids = new Set(activities.map(activity => activity.id));
        return respond([...catalog.results, ...records.values()].filter(result => ids.has(result.activity_id)));
    }

    const route = /^\/api\/activities\/(\d+)(?:\/(rewards|results))?$/.exec(url);
    const activity = route && catalog.activities.find(item => item.id === Number(route[1]) && accessibleProfile(item.kid_id));
    if (!activity) fail(method === 'get' ? 404 : 403, config);
    const endpoint = route[2];
    if (method === 'get' && !endpoint) return respond(getActivity(activity));
    if (method === 'get' && endpoint === 'rewards') return respond(catalog.rewards.filter(reward => reward.activity_id === activity.id));
    if (method === 'post' && endpoint === 'results' && role === 'child') {
        const { response, tries, time } = JSON.parse(config.data);
        if (getActivity(activity).status === 'realizada') fail(409, config);
        if (![activity.response1, activity.response2, activity.response3].includes(response) ||
            !Number.isSafeInteger(tries) || tries < 1 || !Number.isSafeInteger(time) || time < 0) fail(400, config);
        const result = { id: -activity.id, activity_id: activity.id, response, tries, time };
        records.set(activity.id, result);
        return respond(result, 201);
    }
    return fail(method === 'get' ? 404 : 403, config);
};
