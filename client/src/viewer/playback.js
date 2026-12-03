// Next animation at a settled prefix of the loading plan.
export function playbackAction(step, count, direction, loop) {
  if (count <= 0) return { kind: 'stop' };
  if (direction === -1) {
    if (step > 0) return { kind: 'move', index: step - 1 };
    return loop ? { kind: 'wrap', step: count } : { kind: 'stop' };
  }
  if (step < count) return { kind: 'move', index: step };
  return loop ? { kind: 'wrap', step: 0 } : { kind: 'stop' };
}
