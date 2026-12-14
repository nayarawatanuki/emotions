import { access, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const endpoint = 'https://btpfmbtlrabizqtstnkf.supabase.co/functions/v1/emotions-demo-catalog/';
const fields = {
    profiles: ['id', 'name', 'user', 'photo', 'treatment', 'rate', 'birth', 'parent', 'note'],
    activities: ['id', 'kid_id', 'name', 'emotion', 'response1', 'response2', 'response3', 'image', 'image_description', 'status'],
    rewards: ['id', 'activity_id', 'photo', 'message'],
    results: ['id', 'activity_id', 'response', 'tries', 'time'],
};

async function readCatalog(version) {
    const response = await fetch(endpoint + version, { signal: AbortSignal.timeout(10000) });
    assert.ok(response.ok, `${version}: catalog returned HTTP ${response.status}`);
    const catalog = await response.json();
    for (const [collection, keys] of Object.entries(fields)) {
        assert.ok(Array.isArray(catalog[collection]), `${version}: missing ${collection}`);
        for (const record of catalog[collection]) {
            assert.deepEqual(Object.keys(record).sort(), [...keys].sort(), `${version}: unexpected fields in ${collection}`);
        }
    }
    assert.ok(catalog.profiles.some(profile => profile.user === 'crianca-demo'));
    const names = new Set(catalog.activities.map(activity => activity.name));
    const frames = new Set(catalog.activities.map(activity => new URL(activity.image, endpoint).pathname));
    assert.equal(names.size, catalog.activities.length, `${version}: repeated activity title`);
    assert.equal(frames.size, catalog.activities.length, `${version}: repeated activity frame`);
    for (const profile of catalog.profiles) {
        const activities = catalog.activities.filter(activity => activity.kid_id === profile.id);
        const limit = profile.user === 'crianca-demo' ? 1 : 2;
        assert.equal(activities.length, limit, `${version}: unexpected activity count for ${profile.user}`);
    }
    for (const activity of catalog.activities) {
        const choices = [activity.response1, activity.response2, activity.response3];
        assert.equal(new Set(choices).size, choices.length, `${version}: duplicate choices in ${activity.name}`);
        assert.equal(choices.filter(choice => choice === activity.emotion).length, 1,
            `${version}: expected exactly one correct choice in ${activity.name}`);
    }
    const assets = [
        ...catalog.profiles.map(profile => profile.photo).filter(Boolean),
        ...catalog.activities.map(activity => activity.image),
        ...catalog.rewards.map(reward => reward.photo),
    ];
    for (const asset of new Set(assets)) {
        const filename = new URL(asset, endpoint).pathname.split('/').at(-1);
        assert.match(filename, /^[a-z0-9-]+\.(jpg|png|webp)$/i);
        await access(new URL(`./media/${filename}`, import.meta.url));
    }
    return Object.fromEntries(Object.keys(fields).map(key => [key, catalog[key]]));
}

const versions = ['legacy', 'tcc'];
const catalogs = await Promise.all(versions.map(readCatalog));
for (const [index, version] of versions.entries()) {
    const catalog = catalogs[index];
    await writeFile(new URL(`./catalogs/${version}.json`, import.meta.url), JSON.stringify(catalog, null, 2) + '\n');
    console.log(version, Object.fromEntries(Object.entries(catalog).map(([key, records]) => [key, records.length])));
}
