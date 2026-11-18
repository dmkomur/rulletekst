'use client'

import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import type { Event } from '@/payload-types'
import styles from './EventRegistration.module.css'

type EventRegistrationProps = {
  eventId: string
  eventTitle: string
  isUpcoming: boolean
  ageLimit?: Event['ageLimit'] | null
}

type RegistrationState = 'idle' | 'submitting' | 'success' | 'duplicate' | 'error'

type RegistrationResponse = {
  code?: string
  message?: string
}

export function EventRegistration({
  eventId,
  eventTitle,
  isUpcoming,
  ageLimit,
}: EventRegistrationProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [state, setState] = useState<RegistrationState>('idle')
  const [message, setMessage] = useState('')
  const [canSubmit, setCanSubmit] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const titleId = useId()
  const requiresAgeConfirmation = Boolean(ageLimit && ageLimit !== 'A')

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (isOpen && !dialog.open) {
      dialog.showModal()
      dialog.querySelector<HTMLInputElement>('input[name="name"]')?.focus()
    } else if (!isOpen && dialog.open) {
      dialog.close()
    }
  }, [isOpen])

  if (!isUpcoming) {
    return <p className={styles.closedNotice}>Påmeldingen til dette arrangementet er stengt.</p>
  }

  const closeDialog = () => setIsOpen(false)
  const openDialog = () => {
    setState('idle')
    setMessage('')
    setIsOpen(true)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setState('submitting')
    setMessage('')

    const formData = new FormData(event.currentTarget)

    try {
      const response = await fetch('/api/event-registrations/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId,
          name: formData.get('name'),
          email: formData.get('email'),
          ageConfirmed: formData.get('ageConfirmed') === 'true',
        }),
      })
      const result = (await response.json()) as RegistrationResponse

      if (response.status === 201 && result.code === 'registered') {
        setState('success')
        setMessage(result.message || 'Du er påmeldt!')
        formRef.current?.reset()
        setCanSubmit(false)
        return
      }

      if (response.status === 409 && result.code === 'already_registered') {
        setState('duplicate')
        setMessage(result.message || 'Denne e-postadressen er allerede påmeldt.')
        return
      }

      setState('error')
      setMessage(result.message || 'Påmeldingen kunne ikke sendes. Prøv igjen.')
    } catch (error) {
      console.error('Could not submit event registration.', error)
      setState('error')
      setMessage('Vi fikk ikke kontakt med serveren. Prøv igjen om litt.')
    }
  }

  return (
    <>
      <button className={styles.openButton} type="button" onClick={openDialog}>
        Meld deg på <span aria-hidden="true">→</span>
      </button>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby={titleId}
        onCancel={(event) => {
          event.preventDefault()
          closeDialog()
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeDialog()
        }}
      >
        <div className={styles.dialogHeader}>
          <div>
            <p className={styles.eyebrow}>Bli med på visningen</p>
            <h2 id={titleId} className={styles.dialogTitle}>
              Meld deg på
            </h2>
          </div>
          <button
            className={styles.closeButton}
            type="button"
            aria-label="Lukk påmeldingsvindu"
            onClick={closeDialog}
          >
            <span aria-hidden="true">
              <span />
              <span />
            </span>
          </button>
        </div>

        <p className={styles.eventName}>{eventTitle}</p>
        <form
          ref={formRef}
          className={styles.form}
          onInput={(event) => setCanSubmit(event.currentTarget.checkValidity())}
          onSubmit={handleSubmit}
        >
          <label className={styles.field}>
            <span>Navn</span>
            <input
              autoComplete="name"
              maxLength={120}
              minLength={2}
              name="name"
              placeholder="Ditt navn"
              required
              type="text"
            />
          </label>
          <label className={styles.field}>
            <span>E-postadresse</span>
            <input
              autoComplete="email"
              maxLength={254}
              name="email"
              placeholder="navn@eksempel.no"
              required
              type="email"
            />
          </label>
          {requiresAgeConfirmation && (
            <label className={styles.ageConfirmation}>
              <input name="ageConfirmed" required type="checkbox" value="true" />
              <span>
                Jeg bekrefter at jeg oppfyller aldersgrensen på {ageLimit} år for denne visningen.
              </span>
            </label>
          )}

          {message && (
            <p
              className={`${styles.feedback} ${
                state === 'success' ? styles.success : styles.error
              }`}
              role={state === 'success' ? 'status' : 'alert'}
            >
              {message}
            </p>
          )}

          <button
            className={styles.submitButton}
            type="submit"
            disabled={state === 'submitting' || !canSubmit}
          >
            {state === 'submitting' ? 'Sender påmelding…' : 'Bekreft påmelding'}
          </button>
          <p className={styles.privacyNote}>
            Navn og e-postadresse brukes bare til denne påmeldingen. Bekreftelsen på aldersgrensen
            lagres sammen med registreringen.
          </p>
        </form>
      </dialog>
    </>
  )
}
