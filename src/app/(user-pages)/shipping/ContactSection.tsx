'use client'

import React from 'react'
import Link from 'next/link'
import type { ShippingForm } from './types'

type Props = {
  form: ShippingForm
  errors: Record<string, string>
  setField: <K extends keyof ShippingForm>(key: K, value: ShippingForm[K]) => void
}

const baseInput = 'bg-transparent p-3 text-[14px] outline-none border'

const getInputClass = (errors: Record<string, string>, field: string) =>
  `${baseInput} ${errors[field] ? 'border-[#D35565]' : 'border-[#25252533]'}`

const ContactSection = ({ form, errors, setField }: Props) => {
  return (
    <section className="mt-5">
      <h2 className="text-[22px] sm:text-[24px] leading-7 font-normal text-[#252525]">Contact Information</h2>

      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className='space-y-2 flex flex-col'>
          <label className='text-[#252525] text-[14px] font-normal leading-5 tracking-[0.28px]'>Full name</label>
          <input
            id="firstName"
            value={form.firstName}
            onChange={(e) => setField('firstName', e.target.value)}
            placeholder="Enter name"
            className={getInputClass(errors, 'firstName')}
          />
          {errors.firstName && (
            <p className="text-[12px] text-brand-contrast">{errors.firstName}</p>
          )}
        </div>
        {/* <div className='space-y-2 flex flex-col'>
          <label className='text-[#252525] text-[14px] font-normal leading-5 tracking-[0.28px]'>Last name</label>
          <input
            id="lastName"
            value={form.lastName}
            onChange={(e) => setField('lastName', e.target.value)}
            placeholder="Last name"
            className={getInputClass(errors, 'lastName')}
          />
          {errors.lastName && (
            <p className="text-[12px] text-[#D35565]">{errors.lastName}</p>
          )}
        </div> */}
        <div className='space-y-2 flex flex-col'>
          <label className='text-[#252525] text-[14px] font-normal leading-5 tracking-[0.28px]'>Phone</label>
          <input
            value={form.phone}
            onChange={(e) => setField('phone', e.target.value)}
            placeholder="03 -"
            className={getInputClass(errors, 'phone')}
          />
          {errors.phone && (
            <p className="text-[12px] text-[#D35565]">{errors.phone}</p>
          )}
        </div>
        <div className='space-y-2 flex flex-col'>
          <label htmlFor="email" className='text-[#252525] text-[14px] font-normal leading-5 tracking-[0.28px]'>Email</label>
          <input
            id="email"
            value={form.email}
            onChange={(e) => setField('email', e.target.value)}
            placeholder="Email"
            className={getInputClass(errors, 'email')}
          />
          {errors.email && (
            <p className="text-[12px] text-brand-contrast">{errors.email}</p>
          )}
        </div>
      </div>

      <div className="mt-5 text-[13px] text-[#25252599] leading-5">
        By placing your order, you agree to Baskit&apos;s{' '}
        <Link href="/terms-and-conditions" className="underline text-[#252525] hover:text-[#252525CC]">
          Terms & Conditions
        </Link>{' '}
        and{' '}
        <Link href="/privacy-policy" className="underline text-[#252525] hover:text-[#252525CC]">
          Privacy Policy
        </Link>.
      </div>
    </section>
  )
}

export default ContactSection