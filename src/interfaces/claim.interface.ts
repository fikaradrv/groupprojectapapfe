export interface Claim {
  id: string
  orderedPlanId: string
  insurancePlanId?: string
  insurancePlanName?: string
  status: string
  proof: string
  rejectionReason?: string | null
  rejectionDescription?: string | null
  rejectionTimestamp?: string | null
  acceptedNote?: string | null
  acceptedTimestamp?: string | null
  createdAt: string
  updatedAt: string
}

export interface ClaimRequest {
  orderedPlanId: string
  proof: string
}

export interface ProcessClaimRequest {
  claimId: string
  decision: string // "ACCEPT" or "REJECT"
  acceptanceNote?: string | null
  rejectionReason?: string | null
  rejectionDescription?: string | null
}

