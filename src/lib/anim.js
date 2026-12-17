/** Shared animated scalars (0..1), eased every frame in the Scene; read by any component. */
export const anim = { night: 0, explode: 0 }

/** True if an object and all its ancestors are visible (used to skip hidden parts when picking). */
export function isShown(obj) {
  for (let o = obj; o; o = o.parent) if (!o.visible) return false
  return true
}
