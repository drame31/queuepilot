import api from './client'
import type { Business, Service } from '../types'

export const createBusiness = (data: Partial<Business>) =>
  api.post<Business>('/businesses', data).then((r) => r.data)

export const getMyBusiness = () =>
  api.get<Business>('/businesses/mine').then((r) => r.data)

export const getBusinessBySlug = (slug: string) =>
  api.get<Business>(`/businesses/${slug}`).then((r) => r.data)

export const updateBusiness = (data: Partial<Business>) =>
  api.patch<Business>('/businesses/mine', data).then((r) => r.data)

export const getQRCode = () =>
  api.get<{ qr_base64: string; url: string }>('/businesses/mine/qr').then((r) => r.data)

// Services
export const listMyServices = () =>
  api.get<Service[]>('/businesses/mine/services').then((r) => r.data)

export const listPublicServices = (slug: string) =>
  api.get<Service[]>(`/businesses/${slug}/services`).then((r) => r.data)

export const createService = (data: Partial<Service>) =>
  api.post<Service>('/businesses/mine/services', data).then((r) => r.data)

export const updateService = (id: number, data: Partial<Service>) =>
  api.patch<Service>(`/businesses/mine/services/${id}`, data).then((r) => r.data)

export const deleteService = (id: number) =>
  api.delete(`/businesses/mine/services/${id}`)
