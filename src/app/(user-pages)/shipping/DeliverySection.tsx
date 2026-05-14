'use client'

import React from 'react'
import SavedAddressDropdown from './SavedAddressDropdown'
import DeliveryTypeSelector from './DeliveryTypeSelector'
import ScheduledDeliveryFields from './ScheduledDeliveryFields'
import type { SavedAddress, ShippingForm } from './types'

type Props = {
  form: ShippingForm
  errors: Record<string, string>
  setField: <K extends keyof ShippingForm>(key: K, value: ShippingForm[K]) => void
  isCustomerAuthorized: boolean
  savedAddresses: SavedAddress[]
  isAddressDropdownOpen: boolean
  setIsAddressDropdownOpen: React.Dispatch<React.SetStateAction<boolean>>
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
  isAreaDropdownOpen: boolean
  setIsAreaDropdownOpen: React.Dispatch<React.SetStateAction<boolean>>
  lahoreAreas: string[]
   billingSame: boolean
  onBillingSameChange: (value: boolean) => void
}

const baseInput = 'bg-transparent p-3 text-[14px] outline-none border'

const getInputClass = (errors: Record<string, string>, field: string) =>
  `${baseInput} ${errors[field] ? 'border-[#D35565]' : 'border-[#25252533]'}`

const DeliverySection = ({
  form,
  errors,
  setField,
  isCustomerAuthorized,
  savedAddresses,
  isAddressDropdownOpen,
  setIsAddressDropdownOpen,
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
  isAreaDropdownOpen,
  setIsAreaDropdownOpen,
    billingSame,
  onBillingSameChange,
  lahoreAreas,
}: Props) => {
  const handleDeliveryTypeChange = (value: 'instant' | 'scheduled') => {
    setField('deliveryType', value)

    if (value === 'instant') {
      setField('deliveryDate', '')
      setField('deliveryTime', '')
    }
  }

  return (
    <section className="mt-10">
      <h2 className="text-[22px] sm:text-[24px] leading-7 font-normal text-[#252525]">Address</h2>

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* City Dropdown */}
        {/* <div className='space-y-2 flex flex-col'>
          <label className='text-[#252525] text-[14px] font-normal leading-5 tracking-[0.28px]'>City</label>
          <select
            value={form.city}
            onChange={(e) => setField('city', e.target.value)}
            className={getInputClass(errors, 'city')}
          >
            <option value="">Select city</option>
            <option value="Lahore">Lahore</option>
            <option value="" disabled style={{ opacity: 0.4 }}>Coming Soon</option>
            <option value="" disabled style={{ opacity: 0.4 }}>Coming Soon</option>
          </select>
          {errors.city && (
            <p className="text-[12px] text-[#D35565]">{errors.city}</p>
          )}
        </div> */}

        {/* Area Dropdown */}
        {/* <div className='space-y-2 flex flex-col relative'>
          <label className='text-[#252525] text-[14px] font-normal leading-5 tracking-[0.28px]'>Area</label>
          <button
            type="button"
            onClick={() => setIsAreaDropdownOpen(!isAreaDropdownOpen)}
            className={`${baseInput} text-left flex items-center justify-between ${errors.area ? 'border-[#D35565]' : 'border-[#25252533]'}`}
          >
            <span className={form.area ? 'text-[#252525]' : 'text-[#25252599]'}>
              {form.area || 'Select area'}
            </span>
            <svg width="10" height="6" viewBox="0 0 10 6" fill="none" className={`transition-transform ${isAreaDropdownOpen ? 'rotate-180' : ''}`}>
              <path d="M1 1L5 5L9 1" stroke="#25252599" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          
          {isAreaDropdownOpen && (
            <div className="absolute top-full left-0 right-0 z-50 mt-1 border border-[#25252533] bg-white max-h-60 overflow-y-auto">
              {lahoreAreas.map((area) => (
                <button
                  key={area}
                  type="button"
                  onClick={() => {
                    setField('area', area)
                    setIsAreaDropdownOpen(false)
                  }}
                  className={`w-full text-left px-3 py-2 text-[14px] transition-colors ${
                    form.area === area
                      ? 'bg-[#252525] text-white'
                      : 'bg-white text-[#252525] hover:bg-[#f5f1e8]'
                  }`}
                >
                  {area}
                </button>
              ))}
            </div>
          )}
          
          {errors.area && (
            <p className="text-[12px] text-[#D35565]">{errors.area}</p>
          )}
        </div> */}

        {/* Address Input */}
        <div className='space-y-2 flex flex-col sm:col-span-2'>
          <label className='text-[#252525] text-[14px] font-normal leading-5 tracking-[0.28px]'>Address</label>

          {isCustomerAuthorized ? (
            <SavedAddressDropdown
              selectedValue={form.address}
              savedAddresses={savedAddresses}
              isOpen={isAddressDropdownOpen}
              setIsOpen={setIsAddressDropdownOpen}
              selectedAddressId={selectedAddressId}
              isLoadingAddressBook={isLoadingAddressBook}
              isAddingAddress={isAddingAddress}
              setIsAddingAddress={setIsAddingAddress}
              newAddressInput={newAddressInput}
              setNewAddressInput={setNewAddressInput}
              isSavingNewAddress={isSavingNewAddress}
              addressDropdownError={addressDropdownError}
              applySelectedAddress={applySelectedAddress}
              saveAddressFromInput={saveAddressFromInput}
              saveEditedAddress={saveEditedAddress}
              isError={Boolean(errors.address)}
            />
          ) : (
            <input
              value={form.address}
              onChange={(e) => setField('address', e.target.value)}
              placeholder="Town name, house#, street#..."
              className={getInputClass(errors, 'address')}
            />
          )}
          
          {errors.address && (
            <p className="text-[12px] text-[#D35565]">{errors.address}</p>
          )}
        </div>
      </div>



      <DeliveryTypeSelector
        value={form.deliveryType}
        onChange={handleDeliveryTypeChange}
        billingSame={form.billingSame}
        onBillingSameChange={onBillingSameChange}
      />

      {form.deliveryType === 'scheduled' && (
        <ScheduledDeliveryFields
          deliveryDate={form.deliveryDate}
          deliveryTime={form.deliveryTime}
          onDateChange={(value) => setField('deliveryDate', value)}
          onTimeChange={(value) => setField('deliveryTime', value)}
          errors={errors}
        />
      )}
    </section>
  )
}

export default DeliverySection