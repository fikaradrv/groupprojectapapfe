import type { Claim } from './claim.interface'

export interface OrderedPlan {
  id: string
  insurancePlanId: string
  status: string
  expiredDate: string
  claimsCount: number
  claims?: Claim[]
  createdAt: string
  updatedAt: string
}

