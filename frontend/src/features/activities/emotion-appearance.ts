const joy = { tone: 'joy', icon: '😊' }

const appearances = new Map([
  ['alegria', joy],
  ['felicidade', joy],
  ['raiva', { tone: 'anger', icon: '😠' }],
  ['tristeza', { tone: 'sadness', icon: '😢' }],
  ['medo', { tone: 'fear', icon: '😨' }],
  ['surpresa', { tone: 'surprise', icon: '😮' }],
  ['nojo', { tone: 'disgust', icon: '🤢' }]
])

export function emotionAppearance(label: string) {
  return appearances.get(label.trim().toLocaleLowerCase('pt-BR'))
}
