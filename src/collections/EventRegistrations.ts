import type { CollectionConfig, PayloadHandler } from 'payload'
import { adminContentAccess } from '@/access/authoredContent'

const isDuplicateKeyError = (error: unknown): boolean => {
  if (!error || typeof error !== 'object') {
    return false
  }

  if ('code' in error && error.code === 11000) {
    return true
  }

  return 'cause' in error && isDuplicateKeyError(error.cause)
}

const registerForEvent: PayloadHandler = async (req) => {
  let body: unknown

  try {
    body = await req.json?.()
  } catch {
    return Response.json(
      { code: 'invalid_request', message: 'Ugyldig forespørsel.' },
      { status: 400 },
    )
  }

  if (!body || typeof body !== 'object') {
    return Response.json(
      { code: 'invalid_request', message: 'Ugyldig forespørsel.' },
      { status: 400 },
    )
  }

  const { eventId, name, email, ageConfirmed } = body as Record<string, unknown>
  const normalizedName = typeof name === 'string' ? name.trim() : ''
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''

  if (
    typeof eventId !== 'string' ||
    !/^[a-f\d]{24}$/i.test(eventId) ||
    normalizedName.length < 2 ||
    normalizedName.length > 120 ||
    normalizedEmail.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
  ) {
    return Response.json(
      { code: 'invalid_fields', message: 'Kontroller navn og e-postadresse.' },
      { status: 400 },
    )
  }

  const payload = req.payload
  const { docs: events } = await payload.find({
    collection: 'events',
    where: { id: { equals: eventId } },
    limit: 1,
    overrideAccess: true,
  })
  const event = events[0]

  if (!event) {
    return Response.json(
      { code: 'event_not_found', message: 'Vi fant ikke dette arrangementet.' },
      { status: 404 },
    )
  }

  if (new Date(event.eventDate).getTime() <= Date.now()) {
    return Response.json(
      { code: 'registration_closed', message: 'Påmeldingen til dette arrangementet er stengt.' },
      { status: 409 },
    )
  }

  const requiresAgeConfirmation = Boolean(event.ageLimit && event.ageLimit !== 'A')
  if (requiresAgeConfirmation && ageConfirmed !== true) {
    return Response.json(
      {
        code: 'age_confirmation_required',
        message: 'Bekreft at du oppfyller aldersgrensen for å melde deg på.',
      },
      { status: 400 },
    )
  }

  const { docs: existingRegistrations } = await payload.find({
    collection: 'event-registrations',
    where: {
      and: [{ event: { equals: eventId } }, { email: { equals: normalizedEmail } }],
    },
    limit: 1,
    overrideAccess: true,
  })

  if (existingRegistrations.length > 0) {
    return Response.json(
      {
        code: 'already_registered',
        message: 'Denne e-postadressen er allerede påmeldt dette arrangementet.',
      },
      { status: 409 },
    )
  }

  try {
    await payload.create({
      collection: 'event-registrations',
      data: {
        event: eventId,
        name: normalizedName,
        email: normalizedEmail,
        ageConfirmed: ageConfirmed === true,
      },
      overrideAccess: true,
    })
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return Response.json(
        {
          code: 'already_registered',
          message: 'Denne e-postadressen er allerede påmeldt dette arrangementet.',
        },
        { status: 409 },
      )
    }

    throw error
  }

  return Response.json(
    { code: 'registered', message: 'Du er påmeldt! Vi gleder oss til å se deg.' },
    { status: 201 },
  )
}

export const EventRegistrations: CollectionConfig = {
  slug: 'event-registrations',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'event', 'ageConfirmed', 'createdAt'],
    group: 'Arrangementer',
    description: 'Personopplysninger er bare synlige for administratorer.',
  },
  access: {
    read: adminContentAccess,
    create: () => false,
    update: adminContentAccess,
    delete: adminContentAccess,
  },
  graphQL: false,
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (typeof data?.email === 'string') {
          data.email = data.email.trim().toLowerCase()
        }
        if (typeof data?.name === 'string') {
          data.name = data.name.trim()
        }
        return data
      },
    ],
  },
  endpoints: [{ path: '/register', method: 'post', handler: registerForEvent }],
  indexes: [{ fields: ['event', 'email'], unique: true }],
  fields: [
    {
      name: 'event',
      type: 'relationship',
      relationTo: 'events',
      required: true,
      index: true,
    },
    {
      name: 'name',
      type: 'text',
      required: true,
      maxLength: 120,
    },
    {
      name: 'email',
      type: 'email',
      required: true,
    },
    {
      name: 'ageConfirmed',
      type: 'checkbox',
      defaultValue: false,
      label: 'Deltakeren bekrefter å oppfylle aldersgrensen',
    },
  ],
}
