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
  userId: string
  service: ServiceEnum
  bookingId: string
  insurancePlanIds: string[]
}

export interface PayPolicyRequest {
  id: string
}

