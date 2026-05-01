import { LocalizedString } from './common'

export interface Stat {
  value: string
  label: LocalizedString
}

export interface Milestone {
  year: string
  event: LocalizedString
}

export interface TeamMember {
  name: string
  role: LocalizedString
  bio: LocalizedString
  avatar: string
}

export interface AboutData {
  founded: string
  mission: LocalizedString
  vision: LocalizedString
  stats: Stat[]
  milestones: Milestone[]
  team: TeamMember[]
}
