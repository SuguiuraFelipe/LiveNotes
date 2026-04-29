import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

export interface Note {
  id: string
  title: string | null
  content: string
  segmentsJson: string | null
  createdAt: string
  updatedAt: string
}

export interface NoteHistory {
  id: number
  noteId: string
  authorName: string
  contentSnapshot: string
  changedAt: string
}

export const createNote = () => api.post<Note>('/notes').then(r => r.data)

export const getNote = (id: string) => api.get<Note>(`/notes/${id}`).then(r => r.data)

export const getHistory = (id: string) =>
  api.get<NoteHistory[]>(`/notes/${id}/history`).then(r => r.data)

export const joinNote = (noteId: string, name: string) =>
  api.post(`/notes/${noteId}/join`, { name })

export const downloadNote = (id: string) => {
  window.open(`/api/notes/${id}/download`, '_blank')
}
