"use client"

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, Database, CheckCircle, AlertCircle } from 'lucide-react'
import { useData } from '@/lib/data-provider-db'
import { safeLocalStorage } from '@/lib/utils'

export function DataMigration() {
  const { migrateLegacyData, syncStatus, isOnline } = useData()
  const [migrationStatus, setMigrationStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [hasLegacyData, setHasLegacyData] = useState(false)
  const [isClient, setIsClient] = useState(false)

  // Ensure this only runs on client side
  useEffect(() => {
    setIsClient(true)
    // Check if there's legacy data to migrate (client-side only)
    const legacyData = Boolean(
      safeLocalStorage.getItem("wy-exercises") ||
      safeLocalStorage.getItem("wy-sessions") ||
      safeLocalStorage.getItem("wy-templates")
    )
    setHasLegacyData(legacyData)
  }, [])

  const handleMigration = async () => {
    try {
      await migrateLegacyData()
      setMigrationStatus('success')
    } catch (error) {
      console.error('Migration failed:', error)
      setMigrationStatus('error')
    }
  }

  // Don't render anything on server or if no legacy data
  if (!isClient || !hasLegacyData || migrationStatus === 'success') {
    return null
  }

  return (
    <Card className="mb-6 border-blue-200 bg-blue-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="h-5 w-5" />
          Data Migration Available
        </CardTitle>
        <CardDescription>
          We found data stored locally in your browser. You can migrate it to the cloud database for better reliability and access across devices.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {migrationStatus === 'error' && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Migration failed. Please check your internet connection and try again.
            </AlertDescription>
          </Alert>
        )}

        {!isOnline && (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              You appear to be offline or the database is not configured. Migration requires an internet connection and proper database setup.
            </AlertDescription>
          </Alert>
        )}

        <div className="flex items-center gap-2">
          <Button 
            onClick={handleMigration}
            disabled={syncStatus === 'syncing' || !isOnline}
            className="flex items-center gap-2"
          >
            {syncStatus === 'syncing' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Migrating...
              </>
            ) : (
              <>
                <CheckCircle className="h-4 w-4" />
                Migrate Data to Cloud
              </>
            )}
          </Button>

          <div className="text-sm text-muted-foreground">
            Your local data will remain as backup
          </div>
        </div>
      </CardContent>
    </Card>
  )
}