import type { Round, TestDefinition, TestResult } from '../types'

export function bestResult(results: TestResult[], test: TestDefinition, fieldId: string) {
  const field = test.fields.find((item) => item.id === fieldId)
  if (!field || field.direction === 'neutral') return undefined
  return results
    .filter((result) => result.testId === test.id && Number.isFinite(result.values[fieldId]))
    .reduce<TestResult | undefined>((best, result) => {
      if (!best) return result
      return field.direction === 'higher'
        ? result.values[fieldId] > best.values[fieldId] ? result : best
        : result.values[fieldId] < best.values[fieldId] ? result : best
    }, undefined)
}

export function roundAverages(rounds: Round[]) {
  const average = (values: number[]) =>
    values.length ? values.reduce((total, value) => total + value, 0) / values.length : undefined
  return {
    score: average(rounds.map((round) => round.score)),
    putts: average(rounds.flatMap((round) => round.putts === undefined ? [] : [round.putts])),
    gir: average(rounds.flatMap((round) => round.gir === undefined ? [] : [round.gir])),
    fairwayPercent: average(rounds.flatMap((round) =>
      round.fairwaysHit !== undefined && round.fairwaysTotal
        ? [(round.fairwaysHit / round.fairwaysTotal) * 100]
        : [],
    )),
    upAndDownPercent: average(rounds.flatMap((round) =>
      round.upAndDowns !== undefined && round.upAndDownAttempts
        ? [(round.upAndDowns / round.upAndDownAttempts) * 100]
        : [],
    )),
  }
}
