import { describe, it, expect, afterEach } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BookingConfirmation from './BookingConfirmation'
import { renderWithProviders } from '../../test/render'
import type { PublicAppointment } from '../../lib/publicApi'

const booked: PublicAppointment = {
  id: 'a1b2c3d4-0000-4000-8000-000000000001',
  status: 'SCHEDULED',
  serviceName: 'Relleno Cortas',
  professionalName: 'Yumi Mengana',
  date: '2030-03-04T00:00:00.000Z',
  startTime: '16:00',
  endTime: '17:30',
  startsAt: '2030-03-04T21:00:00.000Z',
  endsAt: '2030-03-04T22:30:00.000Z',
  priceAmount: '1500',
  currency: 'CUP',
  manageUrl: '/yumi-manicure/mi-cita/tok0123456789abcdef0123',
  telegram: { botUsername: 'b_bot', linked: false, deepLink: 'https://t.me/b_bot?start=tok' },
}

const show = (over: Partial<PublicAppointment> = {}, email?: string) =>
  renderWithProviders(<BookingConfirmation booked={{ ...booked, ...over }} salonName="Yumi Manicure" email={email} appointmentWord="cita" />)

const original = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
afterEach(() => {
  if (original) Object.defineProperty(navigator, 'clipboard', original)
  else delete (navigator as unknown as Record<string, unknown>).clipboard
})

describe('Confirmación de la reserva', () => {
  it('muestra la referencia de 6 caracteres y el resumen con duración y precio', () => {
    show({}, 'maria@example.com')
    expect(screen.getByRole('heading', { name: '¡Listo! Ya tienes tu cita' })).toBeInTheDocument()
    expect(screen.getByText('A1B2C3')).toBeInTheDocument()
    expect(screen.getByText(/Te enviamos la confirmación a maria@example.com/)).toBeInTheDocument()
    expect(screen.getByText('Relleno Cortas')).toBeInTheDocument()
    expect(screen.getByText(/Lunes 4 de marzo/)).toBeInTheDocument()
    expect(screen.getByText(/16:00–17:30/)).toHaveTextContent('1 h 30 min')
    expect(screen.getByText('Con Yumi Mengana')).toBeInTheDocument()
    expect(screen.getByText('1500 CUP')).toBeInTheDocument()
  })

  it('sin correo ni profesional no inventa esas líneas', () => {
    show({ professionalName: null })
    expect(screen.queryByText(/Te enviamos la confirmación/)).toBeNull()
    expect(screen.queryByText(/^Con /)).toBeNull()
  })

  it('«Cambiar o cancelar» es la acción principal, con la advertencia de guardar el enlace', () => {
    show()
    expect(screen.getByRole('link', { name: /Cambiar o cancelar mi cita/ })).toHaveAttribute('href', '/yumi-manicure/mi-cita/tok0123456789abcdef0123')
    expect(screen.getByRole('note')).toHaveTextContent(/Guarda este enlace.*única forma de cambiar o cancelar tu cita/)
  })

  it('copiar el enlace cambia el botón a «¡Enlace copiado!» y vuelve a su texto', async () => {
    const copied: string[] = []
    const user = userEvent.setup()
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t: string) => { copied.push(t) } }, configurable: true }) // después de setup(), que instala el suyo
    show()
    await user.click(screen.getByRole('button', { name: /Copiar enlace de mi cita/ }))
    expect(await screen.findByRole('button', { name: /¡Enlace copiado!/ })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Enlace copiado')
    expect(copied).toEqual([`${window.location.origin}/yumi-manicure/mi-cita/tok0123456789abcdef0123`])
    await waitFor(() => expect(screen.getByRole('button', { name: /Copiar enlace de mi cita/ })).toBeInTheDocument(), { timeout: 4000 })
  })

  it('si el navegador no deja copiar, muestra el enlace para copiarlo a mano', async () => {
    const user = userEvent.setup()
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => { throw new Error('denied') } }, configurable: true })
    show()
    expect(screen.queryByLabelText(/No pudimos copiarlo/)).toBeNull()
    await user.click(screen.getByRole('button', { name: /Copiar enlace de mi cita/ }))
    const field = await screen.findByLabelText(/No pudimos copiarlo/)
    expect(field).toHaveValue(`${window.location.origin}/yumi-manicure/mi-cita/tok0123456789abcdef0123`)
    expect(field).toHaveAttribute('readonly')
    expect(screen.queryByText('¡Enlace copiado!')).toBeNull()
  })

  it('agrupa calendario y Telegram bajo «Recibe tus recordatorios»', () => {
    show()
    expect(screen.getByRole('heading', { name: 'Recibe tus recordatorios' })).toBeInTheDocument()
    const calendar = screen.getByRole('group', { name: 'Añadir a mi calendario' })
    expect(within(calendar).getByRole('link', { name: /Google Calendar/ })).toBeInTheDocument()
    expect(within(calendar).getByRole('button', { name: /\.ics/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Recibir avisos por Telegram/ })).toHaveAttribute('href', 'https://t.me/b_bot?start=tok')
  })

  it('sin bot de Telegram no ofrece ese aviso', () => {
    show({ telegram: null })
    expect(screen.queryByRole('link', { name: /Telegram/ })).toBeNull()
  })

  it('sin enlace de gestión no muestra los botones de gestionar ni copiar', () => {
    show({ manageUrl: null })
    expect(screen.queryByRole('link', { name: /Cambiar o cancelar/ })).toBeNull()
    expect(screen.queryByRole('button', { name: /Copiar enlace/ })).toBeNull()
  })
})
