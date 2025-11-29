import { ServiceEnum } from './insuranceplan.interface'
import type { OrderedPlan } from './orderedplan.interface'

export interface Policy {
  id: string
  bookingId: string
  userId: string
  startDate: string
  status: string
  service: ServiceEnum
  totalCoverage: number
  totalPrice: number
  planAmount: number
  orderedPlans: OrderedPlan[]
  createdAt: string
  updatedAt: string
}

export interface PolicyRequest {
  service: ServiceEnum
  bookingId: string
  insurancePlanIds: string[]
}

export interface PayPolicyRequest {
  id: string
}

export interface PayPolicySummary {
  policyId: string
  totalPrice: number
  billId: string | null
  billStatus: string | null
}

