"use client"
import DashboardHeaderTwo from "@/layouts/headers/dashboard/DashboardHeaderTwo"
import MailOffcanvas from "./MailOffcanvas"
import EmailReadPanel from "./EmailReadPanel"
import Link from "next/link"
import Image from "next/image"
import { useState } from "react"
import { useMessages } from "@/app/dashboard/message/hooks/useMessages"

import icon_1 from "@/assets/images/dashboard/icon/icon_26.svg"
import icon_2 from "@/assets/images/dashboard/icon/icon_27.svg"
import icon_3 from "@/assets/images/dashboard/icon/icon_43.svg"

const MessageBody = () => {
   const { messages, isLoading, isError, folder, setFolder, updateMessage, deleteMessage } = useMessages()
   const [selected, setSelected] = useState<any>(null)

   const folders = [
      { key: 'inbox', label: 'Inbox' },
      { key: 'sent', label: 'Sent' },
      { key: 'important', label: 'Important' },
      { key: 'trash', label: 'Trash' },
   ] as const

   return (
      <div className="dashboard-body">
         <div className="position-relative">
            <DashboardHeaderTwo title="Message" />

            <div className="row gx-0 align-items-center">
               <MailOffcanvas />
               <div className="col-lg-4">
                  <div className="d-flex align-items-center justify-content-between">
                     <h2 className="main-title d-block d-lg-none m0">Messages</h2>
                     <Link className="new-message-compose rounded-circle" data-bs-toggle="offcanvas" href="#offcanvasScrolling" role="button" aria-controls="offcanvasScrolling">+</Link>
                  </div>
               </div>
               <div className="col-lg-8">
                  <div className="message-pagination ps-lg-4 ps-xxl-5 d-flex align-items-center justify-content-between md-mt-40">
                     <Link href="#" className="prev-msg"><Image src={icon_1} alt="" className="lazy-img" /></Link>
                     <div className="d-flex align-items-center">
                        <span className="fs-16 color-dark fw-500 text-capitalize">{folder}</span>
                     </div>
                     <Link href="#" className="next-msg"><Image src={icon_2} alt="" className="lazy-img" /></Link>
                  </div>
               </div>
            </div>

            <div className="bg-white card-box border-20 p0 mt-30">
               <div className="message-wrapper">
                  <div className="row gx-0">
                     <div className="col-lg-4">
                        <div className="message-sidebar pt-20">
                           <div className="ps-3 pe-3 ps-xxl-4 pe-xxl-4">
                              <div className="d-flex align-items-center justify-content-between">
                                 <div className="page-title fw-500 text-capitalize">{folder}</div>
                                 <div className="action-dots float-end">
                                    <button className="action-btn dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                                       <span></span>
                                    </button>
                                    <ul className="dropdown-menu dropdown-menu-end">
                                       {folders.map((f) => (
                                          <li key={f.key}>
                                             <button
                                                className="dropdown-item"
                                                onClick={() => setFolder(f.key)}
                                             >
                                                {f.label}
                                             </button>
                                          </li>
                                       ))}
                                    </ul>
                                 </div>
                              </div>
                              <form onSubmit={(e) => e.preventDefault()} className="search-form mt-20 mb-20">
                                 <input type="text" placeholder="Search contacts" />
                                 <button><Image src={icon_3} alt="" className="lazy-img m-auto" /></button>
                              </form>

                              <div className="message_filter d-flex align-items-center justify-content-between mb-20" id="module_btns">
                                 <button className="filter_btn active">All</button>
                                 <button className="filter_btn"><span style={{ background: "#FF4545" }}></span> Read</button>
                                 <button className="filter_btn"><span style={{ background: "#3BDA84" }}></span> Unread</button>
                              </div>
                           </div>
                           {isLoading && <p className="text-center p-3">Loading...</p>}
                           {isError && <p className="text-center p-3 text-danger">Failed to load.</p>}
                           {!isLoading && !isError && (
                              <EmailReadPanel
                                 messages={messages}
                                 folder={folder}
                                 selectedId={selected?.id}
                                 onSelect={setSelected}
                              />
                           )}
                        </div>
                     </div>

                     <div className="col-lg-8">
                        {selected ? (
                           <div className="open-email-container pb-40">
                              <div className="email-header divider d-flex justify-content-between ps-4 pe-4 ps-xxl-5 pe-xxl-5">
                                 <div className="sender-info d-flex align-items-center">
                                    {selected.sender.avatar ? (
                                       <img src={selected.sender.avatar} alt={selected.sender.name} className="lazy-img logo rounded-circle" style={{ width: '48px', height: '48px', objectFit: 'cover' }} />
                                    ) : (
                                       <div className="rounded-circle d-flex align-items-center justify-content-center bg-secondary" style={{ width: '48px', height: '48px' }}>
                                          <i className="fa-regular fa-user text-white"></i>
                                       </div>
                                    )}
                                    <div className="ps-3">
                                       <div className="sender-name">{folder === 'sent' ? selected.recipient.name : selected.sender.name}</div>
                                    </div>
                                 </div>
                                 <div className="email-info">
                                    <div className="time">{new Date(selected.sentAt).toLocaleString()}</div>
                                    <div className="d-flex align-items-center justify-content-end">
                                       <button
                                          className="delete-email"
                                          onClick={() => { deleteMessage(selected.id); setSelected(null) }}
                                       >
                                          <i className="fa-regular fa-trash"></i>
                                       </button>
                                       <button
                                          className="reply-email ms-3 me-3"
                                          onClick={() => updateMessage(selected.id, { isImportant: !selected.isImportant })}
                                       >
                                          <i className={`fa-${selected.isImportant ? 'solid' : 'regular'} fa-star`}></i>
                                       </button>
                                    </div>
                                 </div>
                              </div>
                              <div className="email-body divider">
                                 <div className="ps-4 pe-4 ps-xxl-5 pe-xxl-5">
                                    <h2>{selected.subject}</h2>
                                    <p>{selected.body}</p>
                                 </div>
                              </div>
                           </div>
                        ) : (
                           <div className="d-flex align-items-center justify-content-center h-100 p-40">
                              <p className="color-light-2">Select a message to read</p>
                           </div>
                        )}
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </div>
   )
}

export default MessageBody
