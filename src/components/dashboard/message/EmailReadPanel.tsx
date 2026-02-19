"use client"
import Image from "next/image"
import icon_1 from "@/assets/images/dashboard/icon/icon_28.svg"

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

interface EmailReadPanelProps {
   messages: Message[]
   folder: string
   onSelect?: (message: Message) => void
   selectedId?: string
}

const EmailReadPanel = ({ messages, folder, onSelect, selectedId }: EmailReadPanelProps) => {
   return (
      <div className="email-read-panel">
         {messages.map((item) => (
            <div
               key={item.id}
               className={`email-list-item ps-3 pe-3 ps-xxl-4 pe-xxl-4 ${item.isRead ? 'read' : ''} ${item.isImportant ? 'primary' : ''} ${selectedId === item.id ? 'selected' : ''}`}
               onClick={() => onSelect?.(item)}
               style={{ cursor: 'pointer' }}
            >
               <div className="email-short-preview position-relative">
                  <div className="d-flex align-items-center justify-content-between">
                     <div className="sender-name">
                        {folder === 'sent' ? item.recipient.name : item.sender.name}
                     </div>
                     <div className="date">
                        {new Date(item.sentAt).toLocaleDateString('en-US', { month: 'short', day: '2-digit' }).toUpperCase()}
                     </div>
                  </div>
                  <div className="mail-sub">{item.subject}</div>
                  <div className="mail-text">
                     {item.body.length > 80 ? `${item.body.slice(0, 80)}...` : item.body}
                  </div>
               </div>
            </div>
         ))}
      </div>
   )
}

export default EmailReadPanel
