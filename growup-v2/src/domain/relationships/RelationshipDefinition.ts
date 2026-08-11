export type RelationType = 'parent' | 'grandparent' | 'sibling' | 'partner' | 'child' | 'friend' | 'best_friend' | 'classmate' | 'coworker' | 'rival'

export type FriendAction = 'talk' | 'play' | 'study_together' | 'invite_club' | 'help' | 'apologize' | 'defend' | 'ignore' | 'end_friendship'

export interface RelationshipRecord {
  npcId: string
  type: RelationType
  affinity: number
  metAt: { year: number; month: number; day: number }
  isActive: boolean
  lastInteraction?: { year: number; month: number; day: number }
  origin: 'family' | 'school' | 'work' | 'social'
}

export const FRIEND_ACTIONS: Array<{ id: FriendAction; titleKey: string; minAffinity: number; energyCost: number }> = [
  { id: 'talk', titleKey: 'friend.action.talk', minAffinity: -100, energyCost: 5 },
  { id: 'play', titleKey: 'friend.action.play', minAffinity: 10, energyCost: 20 },
  { id: 'study_together', titleKey: 'friend.action.study', minAffinity: 20, energyCost: 15 },
  { id: 'invite_club', titleKey: 'friend.action.invite', minAffinity: 30, energyCost: 10 },
  { id: 'help', titleKey: 'friend.action.help', minAffinity: -100, energyCost: 30 },
  { id: 'apologize', titleKey: 'friend.action.apologize', minAffinity: -100, energyCost: 10 },
  { id: 'defend', titleKey: 'friend.action.defend', minAffinity: 20, energyCost: 25 },
  { id: 'ignore', titleKey: 'friend.action.ignore', minAffinity: -100, energyCost: 0 },
  { id: 'end_friendship', titleKey: 'friend.action.end', minAffinity: -100, energyCost: 0 },
]
