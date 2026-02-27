/**
 * EmployeeReport.tsx
 * 
 * Comprehensive employee details report.
 * Displays full employee information including personal, project, and company details.
 * 
 * Backend endpoint: GET /api/reports/employee-details
 * SQL: SELECT * FROM Employee e JOIN RollOn r ON e.EmployeeNo = r.EmployeeNo ...
 */

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { FileText, Search, Download, Info } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useLookup, LOOKUP_IDS, EMPLOYEE_STATUS } from "@/contexts/LookupContext"

const API_BASE_URL = 'http://127.0.0.1:8000'

type EmployeeDetail = {
  EmployeeNo: string
  CUserID: string
  EmployeeName: string
  GenderID: number
  ServiceLineID: number
  BaseLocationID: number
  OrganizationID: number
  ProductionLineID: number
  EmployerID: number
  EmployeeSourceID: number
  EmployeeStatusID: number
  RollOnDate: string
  RollOffDate: string
  ProjectExperience: string
}

const EmployeeReport = () => {
  const { toast } = useToast()
  const { getLookUpName } = useLookup()
  const [searchQuery, setSearchQuery] = useState("")
  const [results, setResults] = useState<EmployeeDetail[]>([])
  const [isLoading, setIsLoading] = useState(false)

  /**
   * Fetches employee complete details report from backend.
   * DEBUG: Logs request/response for troubleshooting.
   */
  const handleGenerateReport = async () => {
    setIsLoading(true)
    try {
      console.log('[EmployeeReport] 📊 Generating report...')
      const url = searchQuery.trim() 
        ? `${API_BASE_URL}/reports/employee-details?search=${encodeURIComponent(searchQuery.trim())}`
        : `${API_BASE_URL}/reports/employee-details`
      
      const response = await fetch(url)
      if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`)
      
      const data = await response.json()
      setResults(Array.isArray(data) ? data : [])
      console.log('[EmployeeReport] ✅ Report generated:', data.length, 'records')
      
      toast({ title: "Report Generated", description: `${data.length} employee record(s) loaded.` })
    } catch (error) {
      console.error('[EmployeeReport] ❌ Report generation failed:', error)
      toast({ title: "Error", description: "Failed to generate employee report.", variant: "destructive" })
    } finally {
      setIsLoading(false)
    }
  }

  /** Exports report as CSV */
  const handleExport = () => {
    if (results.length === 0) return
    const headers = ['Emp No', 'CUser ID', 'Name', 'Gender', 'Service Line', 'Location', 'Organization', 'Status', 'Roll On', 'Roll Off']
    const rows = results.map(r => [
      r.EmployeeNo, r.CUserID, r.EmployeeName,
      getLookUpName(LOOKUP_IDS.GENDER, r.GenderID),
      getLookUpName(LOOKUP_IDS.SERVICE_LINE, r.ServiceLineID),
      getLookUpName(LOOKUP_IDS.BASE_LOCATION, r.BaseLocationID),
      getLookUpName(LOOKUP_IDS.ORGANIZATION, r.OrganizationID),
      r.EmployeeStatusID === EMPLOYEE_STATUS.ACTIVE ? 'Active' : 'Inactive',
      r.RollOnDate || '', r.RollOffDate || ''
    ].join(','))
    const csv = [headers.join(','), ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob)
    a.download = `employee_report_${new Date().toISOString().split('T')[0]}.csv`; a.click()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <FileText className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold text-foreground">Employee Details Report</h1>
      </div>

      <Card className="bg-card/80 backdrop-blur-sm shadow-soft">
        <CardHeader>
          <CardTitle className="text-primary">Report Filters</CardTitle>
          <CardDescription>Generate comprehensive employee details report</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 items-end">
            <div className="flex-1 space-y-2">
              <Label>Search (Optional)</Label>
              <Input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by name, emp no, or CUser ID..." maxLength={100} />
            </div>
            <Button onClick={handleGenerateReport} disabled={isLoading} className="bg-gradient-primary hover:shadow-hover gap-2">
              <Search className="h-4 w-4" />{isLoading ? 'Generating...' : 'Generate Report'}
            </Button>
            {results.length > 0 && (
              <Button variant="outline" onClick={handleExport} className="gap-2">
                <Download className="h-4 w-4" />Export
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card/80 backdrop-blur-sm shadow-soft">
        <CardHeader>
          <CardTitle className="text-primary">Report Results ({results.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {results.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Emp No</TableHead><TableHead>CUser ID</TableHead><TableHead>Name</TableHead>
                    <TableHead>Gender</TableHead><TableHead>Service Line</TableHead><TableHead>Location</TableHead>
                    <TableHead>Organization</TableHead><TableHead>Employer</TableHead><TableHead>Source</TableHead>
                    <TableHead>Status</TableHead><TableHead>Roll On</TableHead><TableHead>Roll Off</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {results.map((r, i) => (
                    <TableRow key={`${r.EmployeeNo}-${i}`}>
                      <TableCell className="font-medium">{r.EmployeeNo}</TableCell>
                      <TableCell>{r.CUserID || '-'}</TableCell>
                      <TableCell>{r.EmployeeName}</TableCell>
                      <TableCell>{getLookUpName(LOOKUP_IDS.GENDER, r.GenderID)}</TableCell>
                      <TableCell>{getLookUpName(LOOKUP_IDS.SERVICE_LINE, r.ServiceLineID)}</TableCell>
                      <TableCell>{getLookUpName(LOOKUP_IDS.BASE_LOCATION, r.BaseLocationID)}</TableCell>
                      <TableCell>{getLookUpName(LOOKUP_IDS.ORGANIZATION, r.OrganizationID)}</TableCell>
                      <TableCell>{getLookUpName(LOOKUP_IDS.EMPLOYER, r.EmployerID)}</TableCell>
                      <TableCell>{getLookUpName(LOOKUP_IDS.EMPLOYEE_SOURCE, r.EmployeeSourceID)}</TableCell>
                      <TableCell>
                        <Badge className={r.EmployeeStatusID === EMPLOYEE_STATUS.ACTIVE ? "bg-pastel-mint text-accent-foreground" : "bg-destructive text-destructive-foreground"}>
                          {r.EmployeeStatusID === EMPLOYEE_STATUS.ACTIVE ? 'Active' : 'Inactive'}
                        </Badge>
                      </TableCell>
                      <TableCell>{r.RollOnDate || '-'}</TableCell>
                      <TableCell>{r.RollOffDate || '-'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Click "Generate Report" to load employee details.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default EmployeeReport
