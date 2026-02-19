'use client'
import { useState } from 'react'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'
import type { ApiResponse, PaginationMeta } from '@/types/api'

interface Message {
  id: string
  subject: string
  body: string
  isRead: boolean
  isImportant: boolean
  isTrashed: boolean
  sentAt: string
  sender: { id: string; name: string; avatar: string | null }
  recipient: { id: string; name: string; avatar: string | null }
}

type Folder = 'inbox' | 'sent' | 'important' | 'trash'

export const useMessages = () => {
  const [folder, setFolder] = useState<Folder>('inbox')
  const [params, setParams] = useState({ page: 1, limit: 20 })

  const { data, meta, isLoading, isError, post, put, del, invalidate } = useApi<ApiResponse<Message[]>>(
    queryKeys.messages(folder, params as Record<string, unknown>),
    `/api/v1/messages?folder=${folder}&page=${params.page}&limit=${params.limit}`,
    { enabled: true },
  )

  const sendMessage = async (payload: { recipientId: string; subject: string; body: string }) => {
    await post(payload)
    await invalidate(queryKeys.messages('sent', {}))
  }

  const updateMessage = async (id: string, updates: Partial<Pick<Message, 'isRead' | 'isImportant' | 'isTrashed'>>) => {
    await put(updates, { url: `/api/v1/messages/${id}` } as any)
    await invalidate(queryKeys.messages(folder, {}))
  }

  const deleteMessage = async (id: string) => {
    await del({ url: `/api/v1/messages/${id}` } as any)
    await invalidate(queryKeys.messages(folder, {}))
  }

  const changeFolder = (newFolder: Folder) => {
    setFolder(newFolder)
    setParams({ page: 1, limit: 20 })
  }

  return {
    messages: data?.data ?? [],
    pagination: meta?.pagination as PaginationMeta | undefined,
    isLoading,
    isError,
    sendMessage,
    updateMessage,
    deleteMessage,
    folder,
    setFolder: changeFolder,
    params,
    setParams,
  }
}
