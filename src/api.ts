import axios, { AxiosError } from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('flyAwayToken')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

type ProblemDetail = {
  detail?: string
  title?: string
  message?: string
}

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ProblemDetail>
    const responseData = axiosError.response?.data

    if (typeof responseData === 'string') {
      return responseData
    }

    return (
      responseData?.detail ??
      responseData?.message ??
      responseData?.title ??
      axiosError.message ??
      'No se pudo completar la solicitud.'
    )
  }

  if (error instanceof Error) {
    return error.message
  }

  return 'No se pudo completar la solicitud.'
}
