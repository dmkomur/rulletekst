import type { Access } from 'payload'

export const authenticatedContentAccess: Access = ({ req }) => Boolean(req.user)

export const ownContentOrAdminAccess: Access = ({ req }) => {
  const user = req.user

  if (!user) {
    return false
  }

  if (user.role === 'admin') {
    return true
  }

  return {
    author: {
      equals: user.id,
    },
  }
}

export const ownUserOrAdminAccess: Access = ({ req }) => {
  const user = req.user

  if (!user) {
    return false
  }

  if (user.role === 'admin') {
    return true
  }

  return {
    id: {
      equals: user.id,
    },
  }
}

export const adminContentAccess: Access = ({ req }) => req.user?.role === 'admin'
