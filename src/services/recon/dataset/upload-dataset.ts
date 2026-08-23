import { post } from '../../common/api/fetch/post'
import type { Dataset } from '../types'

export function uploadDataset(
  file: File,
  options?: { name?: string; notes?: string; recordPath?: string },
): Promise<Dataset> {
  const form = new FormData()
  form.append('file', file)
  if (options?.name?.trim()) {
    form.append('name', options.name.trim())
  }
  if (options?.notes?.trim()) {
    form.append('notes', options.notes.trim())
  }
  if (options?.recordPath?.trim()) {
    form.append('recordPath', options.recordPath.trim())
  }
  return post<Dataset>('/datasets', form)
}
