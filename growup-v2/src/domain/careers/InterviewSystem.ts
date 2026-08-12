import type { InterviewQuestion } from './JobDefinition'

export const PASS_THRESHOLD = 90
export const STRONG_SCORE = 40
export const ACCEPTABLE_SCORE = 25
export const POOR_SCORE = 10

export interface InterviewState {
  jobId: string
  questions: InterviewQuestion[]
  answers: Array<{ questionId: string; optionId: string; score: number }>
  currentQuestionIndex: number
  completed: boolean
  totalScore: number
  passed: boolean
}

export function createInterviewState(jobId: string, questions: InterviewQuestion[]): InterviewState {
  return {
    jobId,
    questions: questions.slice(0, 3),
    answers: [],
    currentQuestionIndex: 0,
    completed: false,
    totalScore: 0,
    passed: false,
  }
}

export function answerQuestion(
  state: InterviewState,
  optionId: string,
): InterviewState {
  const question = state.questions[state.currentQuestionIndex]
  if (!question) return state

  const option = question.options.find(o => o.id === optionId)
  if (!option) return state

  const newAnswers = [...state.answers, {
    questionId: question.id,
    optionId: option.id,
    score: option.score,
  }]

  const nextIndex = state.currentQuestionIndex + 1
  const completed = nextIndex >= state.questions.length
  const totalScore = newAnswers.reduce((sum, a) => sum + a.score, 0)

  return {
    ...state,
    answers: newAnswers,
    currentQuestionIndex: nextIndex,
    completed,
    totalScore,
    passed: completed ? totalScore >= PASS_THRESHOLD : false,
  }
}

export const SAMPLE_INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  {
    id: 'q1_motivation',
    textKey: 'interview.q1.motivation',
    options: [
      { id: 'a', textKey: 'interview.q1.a.strong', score: STRONG_SCORE },
      { id: 'b', textKey: 'interview.q1.b.acceptable', score: ACCEPTABLE_SCORE },
      { id: 'c', textKey: 'interview.q1.c.poor', score: POOR_SCORE },
    ],
  },
  {
    id: 'q2_experience',
    textKey: 'interview.q2.experience',
    options: [
      { id: 'a', textKey: 'interview.q2.a.strong', score: STRONG_SCORE },
      { id: 'b', textKey: 'interview.q2.b.acceptable', score: ACCEPTABLE_SCORE },
      { id: 'c', textKey: 'interview.q2.c.poor', score: POOR_SCORE },
    ],
  },
  {
    id: 'q3_challenge',
    textKey: 'interview.q3.challenge',
    options: [
      { id: 'a', textKey: 'interview.q3.a.strong', score: STRONG_SCORE },
      { id: 'b', textKey: 'interview.q3.b.acceptable', score: ACCEPTABLE_SCORE },
      { id: 'c', textKey: 'interview.q3.c.poor', score: POOR_SCORE },
    ],
  },
]
