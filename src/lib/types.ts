export interface Profile {
  id: string
  user_id: string
  display_name: string
  club: string
  team: string
  created_at: string
}

export interface Exercise {
  id: string
  user_id: string
  naam: string
  cat: string
  beschrijving: string
  duur: number
  spelers: number
  materiaal: string
  variaties: string[]
  is_default: boolean
  created_at: string
}

export interface TrainingExercise {
  exId: string
  tijd: number
  notities: string
}

export interface Training {
  id: string
  user_id: string
  datum: string
  team: string
  thema: string
  oefeningen: TrainingExercise[]
  created_at: string
}

export interface SeasonBlock {
  id: string
  user_id: string
  theme: string
  start_week: number
  end_week: number
  team: string
  created_at: string
}
