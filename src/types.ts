export type TrainingCategory = 'organized' | 'morning' | 'practice' | 'strength'

export type PlanActivity = {
  id: string
  day: number
  category: TrainingCategory
  title: string
  time?: string
  location?: string
  details?: string
}

export type PlanTemplate = {
  id: string
  name: string
  activities: PlanActivity[]
}

export type TrainingLog = {
  id: string
  activityId?: string
  date: string
  category: TrainingCategory
  title: string
  duration?: number
  time?: string
  location?: string
  focus?: string
  energy?: number
  notes?: string
}

export type PlanCompletion = {
  id: string
  activityId: string
  date: string
}

export type TestCategory = 'Putting' | 'Chip & Putt' | 'Wedge / Range' | 'Fysisk'
export type TestField = {
  id: string
  label: string
  unit: string
  direction: 'higher' | 'lower' | 'neutral'
}

export type TestDefinition = {
  id: string
  category: TestCategory
  name: string
  fields: TestField[]
  description?: string
}

export type TestResult = {
  id: string
  testId: string
  date: string
  values: Record<string, number>
  notes?: string
}

export type LearningTopic = {
  id: string
  category: string
  title: string
  description: string
  completed: boolean
  notes?: string
}

export type Tournament = {
  id: string
  name: string
  date: string
  location?: string
  format?: string
  status: 'Planlagt' | 'Påmeldt' | 'Fullført'
  placement?: string
  roundScores?: number[]
  finalScore?: number
  scoreToPar?: number
  orderOfMeritPoints?: number
  notes?: string
}

export type Round = {
  id: string
  tournamentId?: string
  date: string
  course: string
  score: number
  par: number
  fairwaysHit?: number
  fairwaysTotal?: number
  gir?: number
  putts?: number
  upAndDowns?: number
  upAndDownAttempts?: number
  notes?: string
}

export type PlayerSettings = {
  name: string
  age?: number
  level: string
}
