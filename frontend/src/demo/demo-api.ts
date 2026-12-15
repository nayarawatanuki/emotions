import demoData from './demo-data.json' with { type: 'json' }

function id(value: number) {
  return '00000000-0000-4000-8000-' + String(value).padStart(12, '0')
}

const profiles = demoData.profiles.map((profile) => ({
  ...profile,
  id: id(profile.id),
  username: profile.user,
  dateOfBirth: profile.birth,
  archived: false,
  treatmentActive: profile.treatment === 'Sim',
  hasPhoto: Boolean(profile.photo),
  guardianName: profile.parent,
  reportedLevel: profile.rate || null,
  notes: profile.note || null,
  revision: '0'.repeat(64)
}))

const activities = demoData.activities.map((activity) => ({
  ...activity,
  id: id(activity.id),
  childId: id(activity.kid_id),
  imageAlt: activity.image_description,
  options: [activity.response1, activity.response2, activity.response3].map((label, index) => ({
    id: id(index + 1), label
  })),
  reward: demoData.rewards.find((reward) => reward.activity_id === activity.id)
}))

type Activity = (typeof activities)[number]
type Progress = {
  resultId: string
  attemptsUsed: number
  outcome?: 'correct' | 'attempts_exhausted'
  completedAt?: string
  unlockedMedal?: boolean
  answers: { selectedOptionId: string; isCorrect: boolean }[]
}

export const demoProfiles = profiles.map(({ id, name }) => ({ id, name }))
let childId: string | null = null
let professional = false
const progressKey = 'emotions:demo:modern:progress:v1'
let localProgress = new Map<string, Progress>()
let canPersistProgress = true

function readProgress() {
  if (!canPersistProgress) return localProgress
  try {
    localProgress = new Map(JSON.parse(localStorage.getItem(progressKey) ?? '[]'))
  } catch {
    return localProgress
  }
  return localProgress
}

function saveProgress(progress: Map<string, Progress>, activityId: string, result: Progress) {
  progress.set(activityId, result)
  if (!canPersistProgress) return
  try {
    localStorage.setItem(progressKey, JSON.stringify([...progress]))
  } catch {
    canPersistProgress = false
  }
}

export function enterDemo(profileId?: string) {
  childId = profileId ?? null
  professional = !profileId
}

function activityLabel({ id, name, emotion }: Activity) {
  return { id, name, emotion }
}

function rewardFeedback(activity: Activity, result: Progress) {
  return {
    kind: 'reward',
    ...result,
    emotion: activity.emotion,
    unlockedMedal: result.unlockedMedal ?? false,
    message: activity.reward?.message ?? '',
    imageAlt: activity.reward ? 'Personagem da recompensa de ' + activity.emotion : null
  }
}

function page(items: unknown[]) {
  return Response.json({ items, nextCursor: null })
}

function demoMedia(source: string | null | undefined) {
  if (!source) return undefined
  const file = new URL(source).pathname.split('/').at(-1)
  return file ? new URL('../../contingencia/media/' + file, new URL(import.meta.env.BASE_URL, window.location.origin)).href : undefined
}

export function demoImage(path: string) {
  const [, group, key, suffix] = path.split('/')
  if (group === 'children' && suffix === 'photo') {
    return demoMedia(profiles.find((profile) => profile.id === key)?.photo)
  }
  const activity = activities.find(({ id }) => path.includes('/activities/' + id + '/'))
  if (!activity) return undefined
  return demoMedia(path.endsWith('/feedback-image') || path.endsWith('/images/reward')
    ? activity.reward?.photo
    : activity.image)
}

export async function demoResponse(path: string, options: RequestInit): Promise<Response> {
  options.signal?.throwIfAborted()
  const url = new URL(path, 'https://demo.invalid')
  const route = url.pathname
  const method = options.method ?? 'GET'
  const profile = profiles.find(({ id }) => id === childId)
  const unavailable = () => Response.json(null, { status: 404 })

  if (route === '/auth/logout') {
    childId = null
    professional = false
    return new Response(null, { status: 204 })
  }
  if (route === '/auth/session' || route === '/auth/child/session') {
    const child = route === '/auth/child/session'
    if (child ? !profile : !professional) return Response.json(null, { status: 401 })
    const expiry = new Date(Date.now() + 3_600_000).toISOString()
    return Response.json({
      user: child ? { id: profile?.id, name: profile?.name, role: 'child' }
        : { id: id(0), name: 'Profissional', role: 'professional' },
      csrfToken: 'A'.repeat(43), expiresAt: expiry, idleExpiresAt: expiry
    })
  }

  const progress = readProgress()

  if (professional && method === 'GET') {
    if (route === '/children') return page(url.searchParams.has('archived') ? [] : profiles)
    const [, , profileId, resource] = route.split('/')
    if (route.startsWith('/children/')) {
      const record = profiles.find(({ id }) => id === profileId)
      if (!record) return unavailable()
      if (resource === 'activities') {
        const assigned = activities.filter((item) => item.childId === record.id)
        const [, , , , activityId, results, resultId, report] = route.split('/')
        if (!activityId) return page(assigned.map((item) => ({ ...activityLabel(item), status: 'published' })))
        const activity = assigned.find(({ id }) => id === activityId)
        const result = activity && progress.get(activity.id)
        if (!activity || results !== 'results') return unavailable()
        if (!resultId) return page(result?.outcome ? [{
          ...result, id: result.resultId, sequence: 1, durationSeconds: 0, status: 'completed'
        }] : [])
        if (result?.outcome && resultId === result.resultId && report === 'report') {
          return Response.json({
            ...activityLabel(activity), ...result, sequence: 1, childName: record.name, observations: null,
            rewardMessage: activity.reward?.message ?? '', activityImageAlt: activity.imageAlt,
            rewardImageAlt: activity.reward?.photo ? 'Personagem da recompensa de ' + activity.emotion : null,
            options: activity.options.map((option) => ({ ...option, isCorrect: option.label === activity.emotion })),
            attempts: result.answers.map((answer, index) => ({
              ...answer, id: id(index + 1), attemptNumber: index + 1, durationSeconds: '0'
            }))
          })
        }
      }
      const photo = resource === 'photo' ? demoMedia(record.photo) : undefined
      if (photo) return fetch(photo, { signal: options.signal })
      if (!resource) return Response.json(record)
    }
  }

  if (!profile || !route.startsWith('/child/activities')) return unavailable()
  const assigned = activities.filter((item) => item.childId === profile.id)
  const completed = assigned.flatMap((activity) => {
    const result = progress.get(activity.id)
    return result?.outcome ? [{
      ...activityLabel(activity), ...result, id: result.resultId, activityId: activity.id
    }] : []
  })
  if (route === '/child/activities')
    return page(assigned.filter((item) => !progress.get(item.id)?.outcome)
      .map((item) => ({ ...activityLabel(item), status: progress.get(item.id)?.attemptsUsed ? 'in_progress' : 'ready' })))
  if (route === '/child/activities/history') return page(completed)
  if (route === '/child/activities/medals') {
    const medals = completed.filter((item) => item.outcome === 'correct')
    return page([...new Map(medals.map((item) => [item.emotion, item])).values()])
  }

  const [, , , activityId, action, resultId, subaction] = route.split('/')
  const activity = assigned.find(({ id }) => id === activityId)
  if (!activity) return unavailable()
  let result = progress.get(activityId)
  if (action === 'open' && method === 'POST' && !result?.outcome) {
    result ??= { resultId: crypto.randomUUID(), attemptsUsed: 0, answers: [] }
    saveProgress(progress, activityId, result)
    return Response.json({ ...activityLabel(activity), ...result, imageAlt: activity.imageAlt, options: activity.options })
  }
  if (!result) return unavailable()
  if (subaction === 'reward' && resultId === result.resultId && result.outcome === 'correct')
    return Response.json(rewardFeedback(activity, result))
  if (action !== 'answers' || method !== 'POST' || result.outcome || typeof options.body !== 'string')
    return unavailable()

  const input = JSON.parse(options.body)
  const option = activity.options.find(({ id }) => id === input.optionId)
  if (!option || input.resultId !== result.resultId || input.attempt !== result.attemptsUsed + 1)
    return Response.json(null, { status: 400 })
  const isCorrect = option.label === activity.emotion
  result.answers.push({ selectedOptionId: option.id, isCorrect })
  result.attemptsUsed = input.attempt
  if (!isCorrect && input.attempt < 3) {
    saveProgress(progress, activityId, result)
    return Response.json({ kind: 'retry', attemptsUsed: result.attemptsUsed })
  }
  result.completedAt = new Date().toISOString()
  if (!isCorrect) {
    result.outcome = 'attempts_exhausted'
    saveProgress(progress, activityId, result)
    return Response.json({ kind: 'support', ...result, message: 'Cada tentativa é uma descoberta.', imageAlt: null })
  }
  result.unlockedMedal = !completed.some((item) => item.emotion === activity.emotion && item.outcome === 'correct')
  result.outcome = 'correct'
  saveProgress(progress, activityId, result)
  return Response.json(rewardFeedback(activity, result))
}
