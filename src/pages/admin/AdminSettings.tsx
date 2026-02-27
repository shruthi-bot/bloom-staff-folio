/**
 * AdminSettings.tsx
 * 
 * System settings and configuration page for administrators.
 * Provides overview of system health and configuration options.
 */

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Settings, RefreshCw, Info, Database, Server, Shield } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useLookup } from "@/contexts/LookupContext"

const AdminSettings = () => {
  const { toast } = useToast()
  const { lookupData, isLoading, error, refreshLookupData } = useLookup()

  const lookupCategories = Object.keys(lookupData).length
  const totalValues = Object.values(lookupData).reduce((sum, arr) => sum + (arr?.length || 0), 0)

  const handleRefreshLookups = async () => {
    await refreshLookupData()
    toast({ title: "Refreshed", description: "Lookup data has been reloaded from backend." })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Settings className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold text-foreground">System Settings</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Lookup Data Status */}
        <Card className="bg-card/80 backdrop-blur-sm shadow-soft">
          <CardHeader>
            <CardTitle className="text-primary flex items-center gap-2"><Database className="h-5 w-5" />Lookup Data</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between"><span className="text-muted-foreground">Status</span>
              <Badge className={error ? "bg-destructive text-destructive-foreground" : "bg-pastel-mint text-accent-foreground"}>
                {isLoading ? 'Loading' : error ? 'Error' : 'Loaded'}
              </Badge>
            </div>
            <div className="flex justify-between"><span className="text-muted-foreground">Categories</span><span className="font-medium">{lookupCategories}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Total Values</span><span className="font-medium">{totalValues}</span></div>
            <Button variant="outline" className="w-full gap-2 mt-2" onClick={handleRefreshLookups}>
              <RefreshCw className="h-4 w-4" />Refresh Lookup Data
            </Button>
          </CardContent>
        </Card>

        {/* Backend Status */}
        <Card className="bg-card/80 backdrop-blur-sm shadow-soft">
          <CardHeader>
            <CardTitle className="text-primary flex items-center gap-2"><Server className="h-5 w-5" />Backend</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between"><span className="text-muted-foreground">API URL</span><span className="font-medium text-xs">127.0.0.1:8000</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Framework</span><span className="font-medium">Django</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Database</span><span className="font-medium">SQL Server</span></div>
          </CardContent>
        </Card>

        {/* App Info */}
        <Card className="bg-card/80 backdrop-blur-sm shadow-soft">
          <CardHeader>
            <CardTitle className="text-primary flex items-center gap-2"><Shield className="h-5 w-5" />Application</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between"><span className="text-muted-foreground">Version</span><span className="font-medium">1.0.0</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Frontend</span><span className="font-medium">React + Vite</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">UI Library</span><span className="font-medium">shadcn/ui</span></div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default AdminSettings
