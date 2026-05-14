import React from 'react'
import { settingsMetadata } from '@/lib/siteMetadata'
import SettingsPage from './SettingsPage'

export const metadata = settingsMetadata
export default function page() {
  return (
    <div>
        <SettingsPage />
    </div>
  )
}
