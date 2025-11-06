export interface OrderedPlanStatsPointDTO {
  label: string
  year: number
  month: number
  count: number
}

export interface OrderedPlanStatisticsResponseDTO {
  periodMonths: number
  service: string
  points: OrderedPlanStatsPointDTO[]
}


