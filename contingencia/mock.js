import api from './frontend/services/api';

const media = process.env.PUBLIC_URL + '/../media/';
const kid = {
    id: 1, name: 'Criança', user: 'crianca-demo', photo: media + 'video-avatar.jpg',
    treatment: 'Sim', rate: 'Leve', birth: '2018-01-01', parent: 'Responsável',
    note: 'Registro fictício para demonstração.',
};
const activities = [
    { id: 1, name: 'Reconhecendo emoções', emotion: 'Alegria', response1: 'Medo', response2: 'Alegria', response3: 'Raiva', image: media + 'activity.png', image_description: 'Ilustração de demonstração com cores vivas.', status: 'Não realizada' },
    { id: 2, name: 'Identificando alegria', emotion: 'Alegria', response1: 'Tristeza', response2: 'Alegria', response3: 'Surpresa', image: media + 'activity.png', image_description: 'Ilustração de demonstração com cores vivas.', status: 'realizada' },
    { id: 3, name: 'Atividade 1', emotion: 'Raiva', response1: 'Alegria', response2: 'Medo', response3: 'Raiva', image: media + 'hulk.jpg', image_description: 'Hulk com as sobrancelhas franzidas e a boca aberta, como se estivesse gritando.', status: 'Não realizada' },
].map(activity => ({ ...activity, kid_id: kid.id }));
const rewards = [
    ['reward.png', 'Parabéns por explorar as emoções!'],
    ['reward-completed.png', 'Parabéns por reconhecer a alegria!'],
    ['recompensa.jpg', 'Olá, eu sou a raiva!'],
].map(([file, message], index) => ({ id: index + 1, activity_id: index + 1, photo: media + file, message }));

const records = new Map();
let role;
const baseResult = { id: 1, activity_id: 2, response: 'Alegria', tries: 1, time: '8' };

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
        role = payload.role;
        records.clear();
        return respond({ id: kid.id, name: kid.name });
    }
    if (method === 'post' && url === '/logout') {
        role = undefined;
        records.clear();
        return respond(null, 204);
    }
    if (!role) fail(401, config);
    if (method === 'get' && url === '/api/kids' && role === 'professional') return respond([kid]);
    if (method === 'get' && url === '/api/administrators' && role === 'professional') return respond([]);
    if (method === 'get' && url === '/api/kids/1') return respond(kid);
    if (method === 'get' && url === '/api/kids/1/activities') return respond(activities.map(getActivity));
    if (method === 'get' && url === '/api/kids/1/activity-results') return respond([baseResult, ...records.values()]);

    const route = /^\/api\/activities\/(\d+)(?:\/(rewards|results))?$/.exec(url);
    const activity = route && activities.find(item => item.id === Number(route[1]));
    if (!activity) fail(method === 'get' ? 404 : 403, config);
    const endpoint = route[2];
    if (method === 'get' && !endpoint) return respond(getActivity(activity));
    if (method === 'get' && endpoint === 'rewards') return respond(rewards.filter(reward => reward.activity_id === activity.id));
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
