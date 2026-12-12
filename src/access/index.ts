import type { Access, FieldAccess } from 'payload'

type Role = 'admin' | 'editor' | 'reception'

const hasRole =
  (...roles: Role[]) =>
  ({ req }: { req: { user?: unknown } }) => {
    const user = req.user as { role?: Role } | null | undefined
    return Boolean(user?.role && roles.includes(user.role))
  }

/** Anyone (public website). */
export const anyone: Access = () => true

/** Any signed-in staff member. */
export const staff: Access = ({ req }) => Boolean(req.user)

/** Owners/managers only. */
export const admins: Access = hasRole('admin')

/** Admins + content editors (prices, promos, content). */
export const editors: Access = hasRole('admin', 'editor')

/** Admins + reception (bookings). */
export const frontDesk: Access = hasRole('admin', 'reception')

export const adminsField: FieldAccess = hasRole('admin')

/** Public can read only published docs; staff see everything. */
export const publishedOrStaff: Access = ({ req }) => {
  if (req.user) return true
  return { published: { equals: true } }
}
