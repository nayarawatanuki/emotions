import { ApiError, apiImage, apiRequest, apiResponse, readJsonResponse } from '../../services/api.ts'

export const activityStatusLabels = {
  draft: 'Rascunho',
  published: 'Publicada',
  archived: 'Arquivada'
}

type ActivityStatus = keyof typeof activityStatusLabels

interface ActivityLabel {
  id: string
  name: string
}

type ActivitySummary = ActivityLabel & { emotion: string; status: ActivityStatus }

const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i
const isUuid = (value: unknown): value is string =>
  typeof value === 'string' && uuid.test(value)
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

function parseLabel(value: unknown): ActivityLabel {
  if (
    !isRecord(value) ||
    !isUuid(value.id) ||
    typeof value.name !== 'string'
  ) throw new ApiError(502)
  return { id: value.id, name: value.name }
}

function parseActivity(value: unknown): ActivitySummary {
  if (
    !isRecord(value) ||
    typeof value.emotion !== 'string' ||
    (value.status !== 'draft' && value.status !== 'published' && value.status !== 'archived')
  ) throw new ApiError(502)
  return { ...parseLabel(value), emotion: value.emotion, status: value.status }
}

async function loadActivityPage<Item extends { id: string }>(
  path: string,
  after: string | null,
  signal: AbortSignal,
  parse: (value: unknown) => Item
) {
  if (after !== null && !isUuid(after)) throw new ApiError(400)
  const response = await apiRequest(after ? `${path}?after=${encodeURIComponent(after)}` : path, { signal })
  if (
    !isRecord(response) ||
    !Array.isArray(response.items) ||
    response.items.length > 25 ||
    !(response.nextCursor === null || isUuid(response.nextCursor))
  ) throw new ApiError(502)
  const items = response.items.map(parse)
  if (
    new Set(items.map((item) => item.id)).size !== items.length ||
    (response.nextCursor !== null &&
      (items.length !== 25 || response.nextCursor !== items.at(-1)?.id))
  ) throw new ApiError(502)
  return { items, nextCursor: response.nextCursor }
}

export async function loadActivities(childId: string, after: string | null, signal: AbortSignal) {
  if (!isUuid(childId)) throw new ApiError(400)
  return loadActivityPage(`/children/${childId}/activities`, after, signal, parseActivity)
}

export function loadAvailableActivities(after: string | null, signal: AbortSignal) {
  return loadActivityPage('/child/activities', after, signal, (value) => {
    if (!isRecord(value)) throw new ApiError(502)
    const status = value.status ?? 'ready'
    if (status !== 'ready' && status !== 'in_progress') throw new ApiError(502)
    return { ...parseLabel(value), status }
  })
}

export async function publishActivity(childId: string, activityId: string, csrfToken: string) {
  if (!isUuid(childId) || !isUuid(activityId)) throw new ApiError(400)
  return parseActivity(await apiRequest(`/children/${childId}/activities/${activityId}/publish`, {
    method: 'PATCH',
    body: {},
    csrfToken
  }))
}

export async function createActivity(childId: string, body: FormData, csrfToken: string) {
  if (!isUuid(childId)) throw new ApiError(400)
  const response = await apiResponse(`/children/${childId}/activities`, {
    method: 'POST',
    headers: { 'X-Emotions-Request': '1', 'X-CSRF-Token': csrfToken },
    body
  })
  return parseActivity(await readJsonResponse(response))
}

export interface OpenActivity extends ActivityLabel {
  resultId: string
  attemptsUsed: number
  imageAlt: string
  options: { id: string; label: string }[]
}

export async function openActivity(id: string, csrfToken: string, signal: AbortSignal): Promise<OpenActivity> {
  if (!isUuid(id)) throw new ApiError(400)
  const value = await apiRequest(`/child/activities/${id}/open`, { body: {}, csrfToken, signal })
  if (
    !isRecord(value) ||
    value.id !== id ||
    !isUuid(value.resultId) ||
    (value.attemptsUsed !== 0 && value.attemptsUsed !== 1 && value.attemptsUsed !== 2) ||
    typeof value.imageAlt !== 'string' ||
    !Array.isArray(value.options) ||
    value.options.length !== 3
  ) throw new ApiError(502)
  const options = value.options.map((option: unknown) => {
    if (!isRecord(option) || !isUuid(option.id) || typeof option.label !== 'string')
      throw new ApiError(502)
    return { id: option.id, label: option.label }
  })
  if (new Set(options.map((option) => option.id)).size !== options.length)
    throw new ApiError(502)
  return { ...parseLabel(value), resultId: value.resultId, attemptsUsed: value.attemptsUsed, imageAlt: value.imageAlt, options }
}

export interface ActivityAnswerInput {
  resultId: string
  optionId: string
  operationId: string
  attempt: number
}

export interface ActivityFeedback {
  kind: 'reward' | 'support'
  emotion?: string
  unlockedMedal?: boolean
  attemptsUsed: number
  resultId: string
  message: string
  imageAlt: string | null
}

export async function answerActivity(
  id: string, input: ActivityAnswerInput, csrfToken: string, signal: AbortSignal
): Promise<ActivityFeedback | { kind: 'retry'; attemptsUsed: number }> {
  if (!isUuid(id)) throw new ApiError(400)
  const value = await apiRequest(`/child/activities/${id}/answers`, { body: input, csrfToken, signal })
  if (!isRecord(value) || value.attemptsUsed !== input.attempt) throw new ApiError(502)
  if (value.kind === 'retry' && input.attempt < 3)
    return { kind: value.kind, attemptsUsed: input.attempt }
  if (
    (value.kind !== 'reward' && !(value.kind === 'support' && input.attempt === 3)) ||
    value.resultId !== input.resultId ||
    typeof value.message !== 'string' ||
    !(value.imageAlt === null || typeof value.imageAlt === 'string')
  ) throw new ApiError(502)
  return {
    kind: value.kind, attemptsUsed: input.attempt, resultId: input.resultId,
    message: value.message, imageAlt: value.imageAlt, ...parseMedalFeedback(value)
  }
}

export type ActivityOutcome = 'correct' | 'attempts_exhausted'

function isOutcome(value: unknown): value is ActivityOutcome {
  return value === 'correct' || value === 'attempts_exhausted'
}

function isDate(value: unknown): value is string {
  return typeof value === 'string' && Number.isFinite(Date.parse(value))
}

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

export function loadChildActivityHistory(after: string | null, signal: AbortSignal) {
  return loadActivityPage('/child/activities/history', after, signal, (value) => {
    if (!isRecord(value) || !isUuid(value.activityId) || !isOutcome(value.outcome) || !isDate(value.completedAt))
      throw new ApiError(502)
    return { ...parseLabel(value), activityId: value.activityId, outcome: value.outcome, completedAt: value.completedAt }
  })
}

export function loadChildMedals(after: string | null, signal: AbortSignal) {
  return loadActivityPage('/child/activities/medals', after, signal, (value) => {
    if (!isRecord(value) || !isUuid(value.id) || !isUuid(value.activityId) || typeof value.emotion !== 'string')
      throw new ApiError(502)
    return { id: value.id, activityId: value.activityId, emotion: value.emotion }
  })
}

function parseMedalFeedback(value: Record<string, unknown>) {
  if (value.kind !== 'reward' || value.emotion === undefined) return {}
  if (typeof value.emotion !== 'string' || typeof value.unlockedMedal !== 'boolean') throw new ApiError(502)
  return { emotion: value.emotion, unlockedMedal: value.unlockedMedal }
}

export function childRewardImage(activityId: string, resultId: string) {
  return apiImage(`/child/activities/${activityId}/results/${resultId}/feedback-image`)
}

export async function loadReward(activityId: string, resultId: string, signal: AbortSignal): Promise<ActivityFeedback> {
  if (!isUuid(activityId) || !isUuid(resultId)) throw new ApiError(400)
  const value = await apiRequest(`/child/activities/${activityId}/results/${resultId}/reward`, { signal })
  if (!isRecord(value) || value.kind !== 'reward' || value.resultId !== resultId ||
    !isCount(value.attemptsUsed) || typeof value.message !== 'string' ||
    !(value.imageAlt === null || typeof value.imageAlt === 'string')) throw new ApiError(502)
  return { kind: value.kind, resultId, attemptsUsed: value.attemptsUsed, message: value.message, imageAlt: value.imageAlt, ...parseMedalFeedback(value) }
}

function professionalActivityPath(childId: string, activityId: string) {
  if (!isUuid(childId) || !isUuid(activityId)) throw new ApiError(400)
  return `/children/${childId}/activities/${activityId}`
}

export function loadProfessionalActivityHistory(
  childId: string, activityId: string, after: string | null, signal: AbortSignal
) {
  return loadActivityPage(professionalActivityPath(childId, activityId) + '/results', after, signal, (value) => {
    if (!isRecord(value) || !isUuid(value.id) || !isCount(value.sequence) ||
      !isCount(value.attemptsUsed) || !isCount(value.durationSeconds) ||
      (value.status !== 'ready' && value.status !== 'in_progress' && value.status !== 'completed') ||
      !(value.outcome === null || isOutcome(value.outcome)) ||
      !(value.completedAt === null || isDate(value.completedAt))) throw new ApiError(502)
    const { id, sequence, attemptsUsed, durationSeconds, status, outcome, completedAt } = value
    return { id, sequence, attemptsUsed, durationSeconds, status, outcome, completedAt }
  })
}

export async function repeatActivity(
  childId: string, activityId: string, input: { resultId: string; operationId: string }, csrfToken: string
) {
  await apiRequest(professionalActivityPath(childId, activityId) + '/repetitions', { body: input, csrfToken })
}

export function activityReportPath(childId: string, activityId: string, resultId: string) {
  if (!isUuid(resultId)) throw new ApiError(400)
  return professionalActivityPath(childId, activityId) + `/results/${resultId}/report`
}

export async function loadActivityReport(path: string, signal: AbortSignal) {
  const value = await apiRequest(path, { signal })
  if (!isRecord(value) ||
    typeof value.childName !== 'string' || typeof value.name !== 'string' || typeof value.emotion !== 'string' ||
    !(value.observations === null || typeof value.observations === 'string') ||
    !isCount(value.sequence) || !isDate(value.completedAt) || !isOutcome(value.outcome) ||
    typeof value.rewardMessage !== 'string' ||
    !(value.activityImageAlt === null || typeof value.activityImageAlt === 'string') ||
    !(value.rewardImageAlt === null || typeof value.rewardImageAlt === 'string') ||
    !Array.isArray(value.options) || !Array.isArray(value.attempts)) throw new ApiError(502)
  const options = value.options.map((option: unknown) => {
    if (!isRecord(option) || !isUuid(option.id) || typeof option.label !== 'string' ||
      typeof option.isCorrect !== 'boolean') throw new ApiError(502)
    return { id: option.id, label: option.label, isCorrect: option.isCorrect }
  })
  const attempts = value.attempts.map((attempt: unknown) => {
    if (!isRecord(attempt) || !isUuid(attempt.id) || !isUuid(attempt.selectedOptionId) ||
      !isCount(attempt.attemptNumber) || typeof attempt.durationSeconds !== 'string' ||
      !/^\d+$/.test(attempt.durationSeconds) || typeof attempt.isCorrect !== 'boolean') throw new ApiError(502)
    return {
      id: attempt.id, selectedOptionId: attempt.selectedOptionId, attemptNumber: attempt.attemptNumber,
      durationSeconds: attempt.durationSeconds, isCorrect: attempt.isCorrect
    }
  })
  const { childName, name, emotion, observations, sequence, completedAt, outcome, rewardMessage, activityImageAlt, rewardImageAlt } = value
  return { childName, name, emotion, observations, sequence, completedAt, outcome, rewardMessage, activityImageAlt, rewardImageAlt, options, attempts }
}
