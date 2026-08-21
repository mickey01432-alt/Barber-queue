/* ============================================
   Mera Number — ETA Calculation Engine
   Core differentiator: Accurate live wait times
   ============================================ */

import { QueueEntry, BarberStatus, Service, BarberService, ETAResult } from '@/types';

interface QueueItem {
  booking_id: string;
  customer_name: string;
  service_duration_minutes: number;
  position: number;
  status: string;
  started_at: string | null;
}

/**
 * Calculate ETA for a specific customer in a barber's queue.
 * 
 * Formula:
 * ETA = remaining_time_for_current_service 
 *     + Σ(service_duration for each customer ahead)
 *     + break_remaining (if barber is on break)
 */
export function calculateETA(
  targetPosition: number,
  queueItems: QueueItem[],
  barberStatus: BarberStatus,
  barberBreakRemaining: number = 0,
): ETAResult {
  let totalWaitMinutes = 0;

  // 1. If barber is on break, add remaining break time
  if (barberStatus.status === 'on_break' && barberBreakRemaining > 0) {
    totalWaitMinutes += barberBreakRemaining;
  }

  // 2. If barber is currently serving someone, add remaining service time
  if (barberStatus.status === 'serving' && barberStatus.current_service_started_at) {
    const currentItem = queueItems.find(q => q.status === 'in_service');
    if (currentItem) {
      const elapsedMs = Date.now() - new Date(barberStatus.current_service_started_at).getTime();
      const elapsedMinutes = elapsedMs / 60000;
      const remainingMinutes = Math.max(0, currentItem.service_duration_minutes - elapsedMinutes);
      totalWaitMinutes += remainingMinutes;
    }
  }

  // 3. Sum up durations of all customers ahead in queue
  const waitingAhead = queueItems.filter(
    q => q.position < targetPosition && q.status === 'waiting'
  );

  for (const item of waitingAhead) {
    totalWaitMinutes += item.service_duration_minutes;
  }

  // 4. Calculate estimated start time
  const estimatedStartTime = new Date(Date.now() + totalWaitMinutes * 60000);

  // 5. Count customers ahead
  const customersAhead = waitingAhead.length + 
    (barberStatus.status === 'serving' ? 1 : 0);

  return {
    estimated_wait_minutes: Math.round(totalWaitMinutes),
    estimated_start_time: estimatedStartTime.toISOString(),
    customers_ahead: customersAhead,
    barber_name: '',
    service_name: '',
    recommended_departure: null,
    travel_time_minutes: null,
    is_next: customersAhead === 0,
  };
}

/**
 * Calculate Just-in-Time departure recommendation.
 * 
 * recommended_departure = estimated_turn_time - travel_time - 5min_buffer
 */
export function calculateDepartureTime(
  estimatedStartTime: string,
  travelTimeMinutes: number,
  bufferMinutes: number = 5
): { departure_time: string; should_leave_now: boolean; minutes_until_departure: number } {
  const startTime = new Date(estimatedStartTime);
  const departureTime = new Date(
    startTime.getTime() - (travelTimeMinutes + bufferMinutes) * 60000
  );
  
  const now = Date.now();
  const minutesUntilDeparture = (departureTime.getTime() - now) / 60000;

  return {
    departure_time: departureTime.toISOString(),
    should_leave_now: minutesUntilDeparture <= 0,
    minutes_until_departure: Math.max(0, Math.round(minutesUntilDeparture)),
  };
}

/**
 * Recalculate all ETAs for a barber's entire queue.
 * Should be called whenever the queue state changes.
 */
export function recalculateAllETAs(
  queueItems: QueueItem[],
  barberStatus: BarberStatus,
  barberBreakRemaining: number = 0,
): Map<string, ETAResult> {
  const results = new Map<string, ETAResult>();

  // Sort by position
  const sorted = [...queueItems].sort((a, b) => a.position - b.position);

  for (const item of sorted) {
    if (item.status === 'waiting') {
      const eta = calculateETA(
        item.position,
        sorted,
        barberStatus,
        barberBreakRemaining
      );
      results.set(item.booking_id, eta);
    }
  }

  return results;
}

/**
 * Calculate average service duration from historical data.
 * Falls back to the configured service duration if no history available.
 */
export function getAverageServiceDuration(
  historicalDurations: number[],
  configuredDuration: number,
  weightRecent: boolean = true
): number {
  if (historicalDurations.length === 0) return configuredDuration;

  if (weightRecent && historicalDurations.length >= 5) {
    // Use weighted average — recent services count more
    const recent = historicalDurations.slice(-10);
    const weights = recent.map((_, i) => i + 1);
    const weightedSum = recent.reduce((sum, dur, i) => sum + dur * weights[i], 0);
    const totalWeight = weights.reduce((sum, w) => sum + w, 0);
    return Math.round(weightedSum / totalWeight);
  }

  // Simple average
  const sum = historicalDurations.reduce((a, b) => a + b, 0);
  return Math.round(sum / historicalDurations.length);
}

/**
 * Estimate break remaining time
 */
export function calculateBreakRemaining(
  breakStartedAt: string | null,
  breakDurationMinutes: number | null
): number {
  if (!breakStartedAt || !breakDurationMinutes) return 0;
  
  const elapsed = (Date.now() - new Date(breakStartedAt).getTime()) / 60000;
  return Math.max(0, breakDurationMinutes - elapsed);
}
