// 'use client'

// import React from 'react'
// import { ChevronDown, MapPin, Pencil } from 'lucide-react'
// import type { SavedAddress } from './types'

// type Props = {
//   selectedValue: string
//   savedAddresses: SavedAddress[]
//   isOpen: boolean
//   setIsOpen: React.Dispatch<React.SetStateAction<boolean>>
//   selectedAddressId: string | null
//   isLoadingAddressBook: boolean
//   isAddingAddress: boolean
//   setIsAddingAddress: React.Dispatch<React.SetStateAction<boolean>>
//   newAddressInput: string
//   setNewAddressInput: React.Dispatch<React.SetStateAction<string>>
//   isSavingNewAddress: boolean
//   addressDropdownError: string
//   applySelectedAddress: (address: SavedAddress) => void
//   saveAddressFromInput: () => Promise<void>
//   isError?: boolean
// }

// const SavedAddressDropdown = ({
//   selectedValue,
//   savedAddresses,
//   isOpen,
//   setIsOpen,
//   selectedAddressId,
//   isLoadingAddressBook,
//   isAddingAddress,
//   setIsAddingAddress,
//   newAddressInput,
//   setNewAddressInput,
//   isSavingNewAddress,
//   addressDropdownError,
//   applySelectedAddress,
//   saveAddressFromInput,
//   isError = false,
// }: Props) => {
//   return (
//     <div className="relative">
//       <button
//         type="button"
//         onClick={() => setIsOpen((prev) => !prev)}
//         className={`flex w-full items-center justify-between border bg-transparent px-3 py-3 text-left text-[14px] text-[#252525] ${
//           isError ? 'border-[#D35565]' : 'border-[#25252533]'
//         }`}
//       >
//         <span className="truncate">
//           {selectedValue.trim() ? selectedValue : 'Select saved address'}
//         </span>
//         <ChevronDown
//           className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
//         />
//       </button>

//       {isOpen && (
//         <div className="absolute z-20 mt-1 max-h-[274px] w-full overflow-auto border border-[#25252533] bg-gray-50 p-3">
//           <button
//             type="button"
//             onClick={() => {
//               setIsAddingAddress(true)
//               setNewAddressInput('')
//             }}
//             className="mb-5 block w-full text-left leading-5 text-[14px] text-brand-contrast"
//           >
//             + Add new address
//           </button>

//           {isAddingAddress && (
//             <input
//               autoFocus
//               value={newAddressInput}
//               onChange={(e) => setNewAddressInput(e.target.value)}
//               onBlur={() => {
//                 void saveAddressFromInput()
//               }}
//               onKeyDown={(e) => {
//                 if (e.key === 'Enter') {
//                   e.preventDefault()
//                   void saveAddressFromInput()
//                 }
//               }}
//               placeholder="Enter address"
//               className="mb-2 w-full border border-[#25252533] bg-white px-3 py-2 text-[14px] outline-none"
//             />
//           )}

//           {isLoadingAddressBook ? (
//             <p className="px-2 py-2 text-[13px] text-[#25252599]">Loading addresses...</p>
//           ) : savedAddresses.length > 0 ? (
//             <div className="space-y-1">
//               {savedAddresses.map((address) => {
//                 const isActive = selectedAddressId === String(address.id)

//                 return (
//                   <button
//                     key={address.id}
//                     type="button"
//                     onClick={() => applySelectedAddress(address)}
//                     className={`flex w-full items-center justify-between px-2 py-2 text-left ${
//                       isActive ? 'bg-[#e7e1d3]' : 'hover:bg-[#ebe6d8]'
//                     }`}
//                   >
//                     <div className="flex items-start gap-2 pr-2">
//                       <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#25252599]" />
//                       <div>
//                         <p className="text-[16px] leading-6 text-[#252525]">{address.title}</p>
//                         <p className="text-[14px] leading-5 text-[#25252599]">
//                           {address.addressLine1 || address.fullAddress || 'Address'}
//                         </p>
//                       </div>
//                     </div>
//                     <Pencil className="h-4 w-4 shrink-0 text-[#25252599]" />
//                   </button>
//                 )
//               })}
//             </div>
//           ) : (
//             <p className="px-2 py-2 text-[13px] text-[#25252599]">No saved addresses yet.</p>
//           )}

//           {isSavingNewAddress && (
//             <p className="px-2 pt-2 text-[12px] text-[#25252599]">Saving address...</p>
//           )}

//           {addressDropdownError && (
//             <p className="px-2 pt-2 text-[12px] text-brand-contrast">{addressDropdownError}</p>
//           )}
//         </div>
//       )}
//     </div>
//   )
// }

// export default SavedAddressDropdown

'use client'

import React, { useState } from 'react'
import { ChevronDown, MapPin, Pencil } from 'lucide-react'
import type { SavedAddress } from './types'

type Props = {
  selectedValue: string
  savedAddresses: SavedAddress[]
  isOpen: boolean
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>
  selectedAddressId: string | null
  isLoadingAddressBook: boolean
  isAddingAddress: boolean
  setIsAddingAddress: React.Dispatch<React.SetStateAction<boolean>>
  newAddressInput: string
  setNewAddressInput: React.Dispatch<React.SetStateAction<string>>
  isSavingNewAddress: boolean
  addressDropdownError: string
  applySelectedAddress: (address: SavedAddress) => void
  saveAddressFromInput: () => Promise<void>
  saveEditedAddress: (id: string, updatedAddress: string) => Promise<void>
  isError?: boolean
}

const SavedAddressDropdown = ({
  selectedValue,
  savedAddresses,
  isOpen,
  setIsOpen,
  selectedAddressId,
  isLoadingAddressBook,
  isAddingAddress,
  setIsAddingAddress,
  newAddressInput,
  setNewAddressInput,
  isSavingNewAddress,
  addressDropdownError,
  applySelectedAddress,
  saveAddressFromInput,
  saveEditedAddress,
  isError = false,
}: Props) => {
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null)
  const [editingAddressInput, setEditingAddressInput] = useState('')

  const handleSaveEdit = async (id: string) => {
    if (!editingAddressInput.trim()) return
    await saveEditedAddress(id, editingAddressInput.trim())
    setEditingAddressId(null)
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between border bg-transparent px-3 py-3 text-left text-[14px] text-[#252525] ${
          isError ? 'border-[#D35565]' : 'border-[#25252533]'
        }`}
      >
        <span className="truncate">
          {selectedValue.trim() ? selectedValue : 'Select saved address'}
        </span>
        <ChevronDown
          className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div className="absolute z-20 mt-1 max-h-[274px] w-full overflow-auto border border-[#25252533] bg-gray-50 p-3">
          <button
            type="button"
            onClick={() => {
              setIsAddingAddress(true)
              setNewAddressInput('')
            }}
            className="mb-5 block w-full text-left leading-5 text-[14px] text-brand-contrast"
          >
            + Add new address
          </button>

          {isAddingAddress && (
            <input
              autoFocus
              value={newAddressInput}
              onChange={(e) => setNewAddressInput(e.target.value)}
              onBlur={() => {
                void saveAddressFromInput()
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  void saveAddressFromInput()
                }
              }}
              placeholder="Enter address"
              className="mb-2 w-full border border-[#25252533] bg-white px-3 py-2 text-[14px] outline-none"
            />
          )}

          {isLoadingAddressBook ? (
            <p className="px-2 py-2 text-[13px] text-[#25252599]">Loading addresses...</p>
          ) : savedAddresses.length > 0 ? (
            <div className="space-y-1">
              {savedAddresses.map((address) => {
                const isActive = selectedAddressId === String(address.id)
                const isEditing = editingAddressId === String(address.id)

                return (
                  <button
                    key={address.id}
                    type="button"
                    onClick={() => {
                      if (!isEditing) applySelectedAddress(address)
                    }}
                    className={`flex w-full items-center justify-between px-2 py-2 text-left ${
                      isActive ? 'bg-[#e7e1d3]' : 'hover:bg-[#ebe6d8]'
                    }`}
                  >
                    <div className="flex items-start gap-2 pr-2">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#25252599]" />
                      <div className="flex-1">
                        {isEditing ? (
                          <input
                            autoFocus
                            value={editingAddressInput}
                            onChange={(e) => setEditingAddressInput(e.target.value)}
                            onBlur={() => void handleSaveEdit(String(address.id))}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault()
                                void handleSaveEdit(String(address.id))
                              }
                            }}
                            onClick={(e) => e.stopPropagation()}
                            placeholder="Edit address"
                            className="w-full border border-[#25252533] bg-white px-3 py-2 text-[14px] outline-none"
                          />
                        ) : (
                          <>
                            <p className="text-[16px] leading-6 text-[#252525]">{address.title}</p>
                            <p className="text-[14px] leading-5 text-[#25252599]">
                              {address.addressLine1 || address.fullAddress || 'Address'}
                            </p>
                          </>
                        )}
                      </div>
                    </div>
                    <Pencil
                      className="h-4 w-4 shrink-0 text-[#25252599] cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation()
                        setEditingAddressId(String(address.id))
                        setEditingAddressInput(address.addressLine1 || address.fullAddress || '')
                      }}
                    />
                  </button>
                )
              })}
            </div>
          ) : (
            <p className="px-2 py-2 text-[13px] text-[#25252599]">No saved addresses yet.</p>
          )}

          {isSavingNewAddress && (
            <p className="px-2 pt-2 text-[12px] text-[#25252599]">Saving address...</p>
          )}

          {addressDropdownError && (
            <p className="px-2 pt-2 text-[12px] text-brand-contrast">{addressDropdownError}</p>
          )}
        </div>
      )}
    </div>
  )
}

export default SavedAddressDropdown