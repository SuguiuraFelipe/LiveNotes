import { Client } from '@stomp/stompjs'

export interface NoteUpdate {
  noteId: string
  authorName: string
  content: string
  segmentsJson: string | null
  updatedAt: string
}

export interface EditMessage {
  authorName: string
  content: string
  segmentsJson: string
}

export function createClient(
  noteId: string,
  authorName: string,
  onUpdate: (update: NoteUpdate) => void,
  onUsersUpdate: (users: string[]) => void,
  onConnectionChange: (connected: boolean) => void,
): Client {
  const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws'
  const brokerURL = `${protocol}://${window.location.host}/ws`

  const client = new Client({
    brokerURL,
    reconnectDelay: 5000,
    onConnect: () => {
      onConnectionChange(true)

      client.subscribe(`/topic/notes/${noteId}`, (msg) => {
        onUpdate(JSON.parse(msg.body) as NoteUpdate)
      })

      client.subscribe(`/topic/notes/${noteId}/users`, (msg) => {
        onUsersUpdate(JSON.parse(msg.body) as string[])
      })

      client.publish({
        destination: `/app/notes/${noteId}/hello`,
        body: JSON.stringify({ name: authorName }),
      })
    },
    onDisconnect: () => onConnectionChange(false),
  })

  return client
}

export function sendEdit(client: Client, noteId: string, message: EditMessage) {
  if (client.connected) {
    client.publish({
      destination: `/app/notes/${noteId}/edit`,
      body: JSON.stringify(message),
    })
  }
}
