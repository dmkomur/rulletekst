export function isEventUpcoming(eventDate: string, currentTime = Date.now()): boolean {
  return new Date(eventDate).getTime() > currentTime
}
