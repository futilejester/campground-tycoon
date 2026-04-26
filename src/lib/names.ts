const FIRST = [
  'Alex', 'Mia', 'Jamie', 'Sam', 'Priya', 'Omar', 'Leah', 'Theo', 'Zoe', 'Ben',
  'Noah', 'Sofia', 'Ruby', 'Finn', 'Elena', 'Kai', 'Tom', 'Ivy', 'Hugo', 'Nia',
  'Arlo', 'Maya', 'Jude', 'Freya', 'Ezra', 'Luna', 'Milo', 'Sienna', 'Ollie', 'Beth',
]

const LAST = [
  'Fox', 'Hart', 'Ash', 'Vale', 'Gale', 'Stone', 'Brook', 'Reed', 'Finch', 'Wood',
  'Pine', 'Moss', 'Lark', 'Hill', 'Dale', 'Crane', 'Rain', 'Field', 'Cove', 'Thorn',
]

export function randomName(): string {
  const f = FIRST[Math.floor(Math.random() * FIRST.length)]
  const l = LAST[Math.floor(Math.random() * LAST.length)]
  return `${f} ${l}`
}
