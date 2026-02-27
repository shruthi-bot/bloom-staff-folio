/**
 * TeamExperienceReport.tsx
 * 
 * Report showing team experience and movement history.
 * 
 * Backend endpoint: GET /api/reports/team-experience
 * SQL Reference:
 *   SELECT e.EmployeeNo, e.CUserID, e.EmployeeName,
 *          tm.FromServiceLineID, tm.ToServiceLineID,
 *          tm.FromBaseLocationID, tm.ToBaseLocationID,
 *          tm.FromOrganizationID, tm.ToOrganizationID,
 *          tm.FromDate, tm.BillStartDate
 *   FROM Employee e
 *   JOIN TeamMovement tm ON e.EmployeeNo = tm.EmployeeNo
 *   ORDER BY tm.FromDate DESC
 */

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Users, Search, Download } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useLookup, LOOKUP_IDS } from "@/contexts/LookupContext"

const API_BASE_URL = 'http://127.0.0.1:8000'

type TeamExpRecord = {
  EmployeeNo: string; CUserID: string; EmployeeName: string
  FromServiceLineID: number; ToServiceLineID: number
  FromBaseLocationID: number; ToBaseLocationID: number
  FromOrganizationID: number; ToOrganizationID: number
  FromDate: string; BillStartDate: string
}

const TeamExperienceReport = () => {
  const { toast } = useToast()
  const { getLookUpName } = useLookup()
  const [searchQuery, setSearchQuery] = useState("")
  const [results, setResults] = useState<TeamExpRecord[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const handleGenerate = async () => {
    setIsLoading(true)
    try {
      const url = searchQuery.trim()
        ? `${API_BASE_URL}/reports/team-experience?search=${encodeURIComponent(searchQuery.trim())}`
        : `${API_BASE_URL}/reports/team-experience`
      console.log('[TeamExperienceReport] 📊 Generating...')
      const response = await fetch(url)
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const data = await response.json()
      setResults(Array.isArray(data) ? data : [])
      console.log('[TeamExperienceReport] ✅ Results:', data.length)
      toast({ title: "Report Generated", description: `${data.length} record(s) found.` })
    } catch (error) {
      console.error('[TeamExperienceReport] ❌ Failed:', error)
      toast({ title: "Error", description: "Failed to generate team experience report.", variant: "destructive" })
    } finally { setIsLoading(false) }
  }

  const handleExport = () => {
    if (results.length === 0) return
    const headers = ['Emp No','CUser ID','Name','From Service Line','To Service Line','From Location','To Location','From Org','To Org','From Date','Bill Start Date']
    const rows = results.map(r => [r.EmployeeNo, r.CUserID, r.EmployeeName,
      getLookUpName(LOOKUP_IDS.SERVICE_LINE, r.FromServiceLineID), getLookUpName(LOOKUP_IDS.SERVICE_LINE, r.ToServiceLineID),
      getLookUpName(LOOKUP_IDS.BASE_LOCATION, r.FromBaseLocationID), getLookUpName(LOOKUP_IDS.BASE_LOCATION, r.ToBaseLocationID),
      getLookUpName(LOOKUP_IDS.ORGANIZATION, r.FromOrganizationID), getLookUpName(LOOKUP_IDS.ORGANIZATION, r.ToOrganizationID),
      r.FromDate || '', r.BillStartDate || ''
    ].join(','))
    const blob = new Blob([[headers.join(','), ...rows].join('\n')], { type: 'text/csv' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob)
    a.download = `team_experience_report_${new Date().toISOString().split('T')[0]}.csv`; a.click()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Users className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold text-foreground">Team Experience Report</h1>
      </div>

      <Card className="bg-card/80 backdrop-blur-sm shadow-soft">
        <CardHeader>
          <CardTitle className="text-primary">Filter</CardTitle>
          <CardDescription>View team movement history and experience across service lines</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 items-end">
            <div className="flex-1 space-y-2">
              <Label>Search (Optional)</Label>
              <Input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Employee name, number..." maxLength={100} />
            </div>
            <Button onClick={handleGenerate} disabled={isLoading} className="bg-gradient-primary hover:shadow-hover gap-2">
              <Search className="h-4 w-4" />{isLoading ? 'Loading...' : 'Generate'}
            </Button>
            {results.length > 0 && (
              <Button variant="outline" onClick={handleExport} className="gap-2"><Download className="h-4 w-4" />Export</Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card/80 backdrop-blur-sm shadow-soft">
        <CardHeader><CardTitle className="text-primary">Team Experience ({results.length})</CardTitle></CardHeader>
        <CardContent>
          {results.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Emp No</TableHead><TableHead>CUser ID</TableHead><TableHead>Name</TableHead>
                    <TableHead>From Service Line</TableHead><TableHead>To Service Line</TableHead>
                    <TableHead>From Location</TableHead><TableHead>To Location</TableHead>
                    <TableHead>From Org</TableHead><TableHead>To Org</TableHead>
                    <TableHead>From Date</TableHead><TableHead>Bill Start</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {results.map((r, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{r.EmployeeNo}</TableCell>
                      <TableCell>{r.CUserID || '-'}</TableCell>
                      <TableCell>{r.EmployeeName}</TableCell>
                      <TableCell>{getLookUpName(LOOKUP_IDS.SERVICE_LINE, r.FromServiceLineID)}</TableCell>
                      <TableCell>{getLookUpName(LOOKUP_IDS.SERVICE_LINE, r.ToServiceLineID)}</TableCell>
                      <TableCell>{getLookUpName(LOOKUP_IDS.BASE_LOCATION, r.FromBaseLocationID)}</TableCell>
                      <TableCell>{getLookUpName(LOOKUP_IDS.BASE_LOCATION, r.ToBaseLocationID)}</TableCell>
                      <TableCell>{getLookUpName(LOOKUP_IDS.ORGANIZATION, r.FromOrganizationID)}</TableCell>
                      <TableCell>{getLookUpName(LOOKUP_IDS.ORGANIZATION, r.ToOrganizationID)}</TableCell>
                      <TableCell>{r.FromDate || '-'}</TableCell>
                      <TableCell>{r.BillStartDate || '-'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Click "Generate" to view team experience report.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default TeamExperienceReport
