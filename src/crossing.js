// Did this step go through the doorway? Positions are in the door's own space:
// the door stands on y = 0, faces +Z, and the other world is behind it.
export const DOOR = { width: 1, height: 2.1 };

export function crossed(before, after, door = DOOR) {
  if (before.z > 0 === after.z > 0) return 0;
  const t = before.z / (before.z - after.z);
  const x = before.x + (after.x - before.x) * t, y = before.y + (after.y - before.y) * t;
  if (Math.abs(x) > door.width / 2 || y < 0 || y > door.height) return 0; // walked around it
  return after.z < before.z ? 1 : -1; // 1 = going in, -1 = coming out
}
