/**
 * LookupContext.tsx
 * 
 * Global context provider for lookup data.
 * Fetches lookup values once on app load and makes them available
 * throughout the entire web session via React Context.
 * 
 * Usage: Wrap your app with <LookupProvider> and use useLookup() hook in any component.
 * 
 * Backend endpoint: GET http://127.0.0.1:8000/fetch-lookup-values-no-input
 * Returns: { [lookupId: number]: Array<{ LookUpValueID: number, LookUpValueName: string }> }
 */

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react"
import { useToast } from "@/hooks/use-toast"

// ─── Lookup ID Constants ─────────────────────────────────────────────
// These IDs map to database lookup categories used across the application
export const LOOKUP_IDS = {
  EMPLOYER: 6,           // Employer types (TCS, Subcontractor, etc.)
  SERVICE_LINE: 7,       // Service line categories
  BASE_LOCATION: 8,      // Office/base locations
  ROLLOFF: 11,           // Roll-off status options
  EMPLOYEE_SOURCE: 13,   // Employee source (Direct, Transfer, etc.)
  ROLLOFF_REASON: 14,    // Reasons for roll-off
  ROLLOFF_REMARKS: 15,   // Roll-off remarks
  GENDER: 16,            // Gender options
  ORGANIZATION: 17,      // Organization units
  PRODUCTION_LINE: 18,   // Production line categories
} as const

// ─── Employee Status Constants ───────────────────────────────────────
export const EMPLOYEE_STATUS = {
  ACTIVE: 72,
  INACTIVE: 73,
  NEW: 203,
} as const

// ─── Types ───────────────────────────────────────────────────────────
export type LookupItem = {
  LookUpValueID: number
  LookUpValueName: string
}

export type LookupData = {
  [key: number]: LookupItem[]
}

type LookupContextType = {
  /** The full lookup data map keyed by lookup category ID */
  lookupData: LookupData
  /** Whether lookup data is currently being fetched */
  isLoading: boolean
  /** Any error that occurred during fetch */
  error: string | null
  /** 
   * Resolve a lookup value ID to its display name.
   * @param lookupId - The lookup category ID (e.g., LOOKUP_IDS.GENDER)
   * @param itemId - The specific value ID to resolve
   * @returns The display name, or 'TBD' if not found
   */
  getLookUpName: (lookupId: number, itemId: number | undefined) => string
  /** 
   * Get all lookup items for a specific category.
   * @param lookupId - The lookup category ID
   * @returns Array of lookup items, or empty array if not found
   */
  getLookupItems: (lookupId: number) => LookupItem[]
  /** Force re-fetch lookup data from backend */
  refreshLookupData: () => Promise<void>
}

// ─── Context Creation ────────────────────────────────────────────────
const LookupContext = createContext<LookupContextType | undefined>(undefined)

// ─── Backend API Base URL ────────────────────────────────────────────
const API_BASE_URL = 'http://127.0.0.1:8000'

// ─── Provider Component ──────────────────────────────────────────────
export function LookupProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast()
  const [lookupData, setLookupData] = useState<LookupData>({})
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  /**
   * Fetches all lookup values from the backend.
   * Called once on mount and can be manually refreshed.
   * DEBUG: Logs success/failure to console for troubleshooting.
   */
  const fetchLookupData = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      console.log('[LookupProvider] Fetching lookup data from backend...')
      const response = await fetch(`${API_BASE_URL}/fetch-lookup-values-no-input`)
      
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`)
      }
      
      const data = await response.json()
      
      // Validate response structure
      if (typeof data !== 'object' || data === null) {
        throw new Error('Invalid lookup data format received from backend')
      }
      
      setLookupData(data)
      console.log('[LookupProvider] ✅ Lookup data loaded successfully. Categories:', Object.keys(data).length)
      console.log('[LookupProvider] Available lookup IDs:', Object.keys(data).join(', '))
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error'
      setError(errorMessage)
      console.error('[LookupProvider] ❌ Failed to fetch lookup data:', errorMessage)
      toast({
        title: "Lookup Data Error",
        description: "Failed to load lookup data from backend. Some dropdowns may not populate.",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }, [toast])

  // Fetch lookup data once on app mount
  useEffect(() => {
    fetchLookupData()
  }, [fetchLookupData])

  /**
   * Resolves a lookup value ID to its display name.
   * Handles edge cases: undefined/null itemId, non-integer values, missing data.
   */
  const getLookUpName = useCallback((lookupId: number, itemId: number | undefined): string => {
    // Guard: Return 'TBD' if no item ID provided
    if (itemId === undefined || itemId === null) return 'TBD'
    
    // Ensure itemId is a valid integer
    const parsedItemId = Number.isInteger(itemId) ? itemId : parseInt(String(itemId), 10)
    
    // Guard: Check for NaN after parsing
    if (isNaN(parsedItemId)) {
      console.warn(`[LookupProvider] Invalid itemId "${itemId}" for lookupId ${lookupId}`)
      return 'TBD'
    }
    
    // Find and return the matching value name
    const items = lookupData[lookupId]
    if (!items || !Array.isArray(items)) {
      console.warn(`[LookupProvider] No lookup items found for lookupId ${lookupId}`)
      return 'TBD'
    }
    
    const match = items.find((item) => item.LookUpValueID === parsedItemId)
    return match?.LookUpValueName || 'TBD'
  }, [lookupData])

  /**
   * Returns all lookup items for a given category ID.
   * Returns empty array if category not found (safe for .map()).
   */
  const getLookupItems = useCallback((lookupId: number): LookupItem[] => {
    return lookupData[lookupId] || []
  }, [lookupData])

  const value: LookupContextType = {
    lookupData,
    isLoading,
    error,
    getLookUpName,
    getLookupItems,
    refreshLookupData: fetchLookupData,
  }

  return (
    <LookupContext.Provider value={value}>
      {children}
    </LookupContext.Provider>
  )
}

// ─── Custom Hook ─────────────────────────────────────────────────────
/**
 * Hook to access lookup data anywhere in the app.
 * Must be used within a <LookupProvider>.
 * 
 * @example
 * const { getLookUpName, getLookupItems } = useLookup()
 * const genderName = getLookUpName(LOOKUP_IDS.GENDER, employee.GENDERID)
 * const genderOptions = getLookupItems(LOOKUP_IDS.GENDER)
 */
export function useLookup() {
  const context = useContext(LookupContext)
  if (context === undefined) {
    throw new Error('useLookup must be used within a LookupProvider')
  }
  return context
}
