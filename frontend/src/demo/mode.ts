declare const __EMOTIONS_PAGES_DEMO__: boolean

export const demoMode = typeof __EMOTIONS_PAGES_DEMO__ !== 'undefined' && __EMOTIONS_PAGES_DEMO__

type DemoTransport = Pick<typeof import('./demo-api.ts'), 'demoResponse' | 'demoImage'>
export let demoTransport: DemoTransport | undefined

export async function prepareDemo() {
  if (import.meta.env.MODE === 'pages-demo') demoTransport = await import('./demo-api.ts')
}
