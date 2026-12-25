import Dexie, { type EntityTable } from 'dexie'
import { learningDefaults, olyoJuniorTourSør2027, srixonTour2027, testDefinitions, winterActivities, xTour2027 } from '../data/defaults'
import { newId } from '../lib/id'
import type {
  LearningTopic,
  PlanActivity,
  PlanCompletion,
  PlanTemplate,
  PlayerSettings,
  Round,
  TestDefinition,
  TestResult,
  Tournament,
  TrainingLog,
} from '../types'

export type AppSettings = PlayerSettings & { id: 'profile'; activePlanId: string }

class GolfDatabase extends Dexie {
  plans!: EntityTable<PlanTemplate, 'id'>
  logs!: EntityTable<TrainingLog, 'id'>
  completions!: EntityTable<PlanCompletion, 'id'>
  tests!: EntityTable<TestDefinition, 'id'>
  testResults!: EntityTable<TestResult, 'id'>
  topics!: EntityTable<LearningTopic, 'id'>
  tournaments!: EntityTable<Tournament, 'id'>
  rounds!: EntityTable<Round, 'id'>
  settings!: EntityTable<AppSettings, 'id'>

  constructor() {
    super('johans-golfapp')
    this.version(1).stores({
      plans: 'id, name',
      logs: 'id, date, category, activityId',
      completions: 'id, activityId, date',
      tests: 'id, category, name',
      testResults: 'id, testId, date',
      topics: 'id, category, title',
      tournaments: 'id, date, status',
      rounds: 'id, date, tournamentId',
      settings: 'id',
    })
  }
}

export const db = new GolfDatabase()

export async function initializeDatabase() {
  await db.transaction(
    'rw',
    db.plans,
    db.completions,
    db.tests,
    db.topics,
    db.settings,
    async () => {
      let plan = await db.plans.get('winter')
      if (!plan) {
        plan = { id: 'winter', name: 'Vinter', activities: winterActivities }
        await db.plans.add(plan)
      }

      if ((await db.tests.count()) === 0) {
        await db.tests.bulkAdd(testDefinitions)
      } else {
        for (const test of testDefinitions) {
          if (!(await db.tests.get(test.id))) await db.tests.add(test)
        }
      }
      if ((await db.topics.count()) === 0) await db.topics.bulkAdd(learningDefaults)
      const settings = await db.settings.get('profile')
      if (!settings) {
        await db.settings.add({ id: 'profile', name: 'Johans', level: 'Junior', activePlanId: 'winter' })
      } else if (!(await db.plans.get(settings.activePlanId))) {
        await db.settings.update('profile', { activePlanId: 'winter' })
      }
    },
  )
  for (const tournament of [...srixonTour2027, ...xTour2027, ...olyoJuniorTourSør2027]) {
    if (!(await db.tournaments.get(tournament.id))) await db.tournaments.add(tournament)
  }
}

export function copyActivity(activity: PlanActivity): PlanActivity {
  return { ...activity, id: newId() }
}

export async function exportData() {
  const data = {
    version: 1,
    exportedAt: new Date().toISOString(),
    plans: await db.plans.toArray(),
    logs: await db.logs.toArray(),
    completions: await db.completions.toArray(),
    tests: await db.tests.toArray(),
    testResults: await db.testResults.toArray(),
    topics: await db.topics.toArray(),
    tournaments: await db.tournaments.toArray(),
    rounds: await db.rounds.toArray(),
    settings: await db.settings.toArray(),
  }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `johans-golfapp-${new Date().toISOString().slice(0, 10)}.json`
  anchor.click()
  URL.revokeObjectURL(url)
}
