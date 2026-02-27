/**
 * RollOnOffReport.tsx
 * 
 * Report for employee roll-on and roll-off activities.
 * Shows combined view of employee movements in/out of projects.
 * 
 * Backend endpoints:
 *   GET /api/reports/rollon-rolloff?from=YYYY-MM-DD&to=YYYY-MM-DD
 * 
 * SQL Reference:
 *   SELECT e.EmployeeNo, e.CUserID, e.EmployeeName,
 *          r.RollOnDate, r.ServiceLineID, r.BaseLocationID,
 *          ro.RollOffDate, ro.RollOffReasonID
 *   FROM Employee e
 *   LEFT JOIN RollOn r ON e.EmployeeNo = r.EmployeeNo
 *   LEFT JOIN RollOff ro ON e.EmployeeNo = ro.EmployeeNo
 *   WHERE r.RollOnDate BETWEEN @FromDate AND @ToDate
 *      OR ro.RollOffDate BETWEEN @FromDate AND @ToDate
 *   ORDER BY COALESCE(r.RollOnDate, ro.RollOffDate) DESC
 */

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { CalendarIcon, ArrowLeftRight, Download, Search } from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"
import { useLookup, LOOKUP_IDS } from "@/contexts/LookupContext"
import { Label } from "@/components/ui/label"

const API_BASE_URL = 'http://127.0.0.1:8000'

type RollOnOffRecord = {
  EmployeeNo: string; CUserID: string; EmployeeName: string
  RollOnDate: string; RollOffDate: string; ServiceLineID: number
  BaseLocationID: number; RollOffReasonID: number; Type: string
}

const RollOnOffReport = () => {
  const { toast } = useToast()
  const { getLookUpName } = useLookup()
  const [fromDate, setFromDate] = useState<Date>()
  const [toDate, setToDate] = useState<Date>()
  const [results, setResults] = useState<RollOnOffRecord[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const handleGenerate = async () => {
    if (!fromDate || !toDate) {
      toast({ title: "Date Range Required", description: "Please select both from and to dates.", variant: "destructive" })
      return
    }
    setIsLoading(true)
    try {
      const params = `from=${format(fromDate, 'yyyy-MM-dd')}&to=${format(toDate, 'yyyy-MM-dd')}`
      console.log('[RollOnOffReport] 📊 Generating report:', params)
      const response = await fetch(`${API_BASE_URL}/reports/rollon-rolloff?${params}`)
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const data = await response.json()
      setResults(Array.isArray(data) ? data : [])
      console.log('[RollOnOffReport] ✅ Results:', data.length)
      toast({ title: "Report Generated", description: `${data.length} records found.` })
    } catch (error) {
      console.error('[RollOnOffReport] ❌ Failed:', error)
      toast({ title: "Error", description: "Failed to generate roll on/off report.", variant: "destructive" })
    } finally { setIsLoading(false) }
  }

  const handleExport = () => {
    if (results.length === 0) return
    const headers = ['Emp No','CUser ID','Name','Type','Roll On Date','Roll Off Date','Service Line','Location','Roll Off Reason']
    const rows = results.map(r => [r.EmployeeNo, r.CUserID, r.EmployeeName, r.Type, r.RollOnDate||'', r.RollOffDate||'',
      getLookUpName(LOOKUP_IDS.SERVICE_LINE, r.ServiceLineID), getLookUpName(LOOKUP_IDS.BASE_LOCATION, r.BaseLocationID),
      getLookUpName(LOOKUP_IDS.ROLLOFF_REASON, r.RollOffReasonID)
    ].join(','))
    const blob = new Blob([[headers.join(','), ...rows].join('\n')], { type: 'text/csv' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob)
    a.download = `rollon_rolloff_report_${format(new Date(), 'yyyy-MM-dd')}.csv`; a.click()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <ArrowLeftRight className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold text-foreground">Roll On / Roll Off Report</h1>
      </div>

      <Card className="bg-card/80 backdrop-blur-sm shadow-soft">
        <CardHeader>
          <CardTitle className="text-primary">Date Range Filter</CardTitle>
          <CardDescription>Select date range to view roll on/off activities</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 items-end">
            <div className="space-y-2">
              <Label>From Date *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className={cn("w-[200px] justify-start text-left", !fromDate && "text-muted-foreground")}>
                    <CalendarIcon className="mr-2 h-4 w-4" />{fromDate ? format(fromDate, "PPP") : "Select date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={fromDate} onSelect={setFromDate} initialFocus className="p-3 pointer-events-auto" /></PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label>To Date *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className={cn("w-[200px] justify-start text-left", !toDate && "text-muted-foreground")}>
                    <CalendarIcon className="mr-2 h-4 w-4" />{toDate ? format(toDate, "PPP") : "Select date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={toDate} onSelect={setToDate} initialFocus className="p-3 pointer-events-auto" /></PopoverContent>
              </Popover>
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
        <CardHeader><CardTitle className="text-primary">Results ({results.length})</CardTitle></CardHeader>
        <CardContent>
          {results.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Emp No</TableHead><TableHead>CUser ID</TableHead><TableHead>Name</TableHead>
                    <TableHead>Type</TableHead><TableHead>Roll On Date</TableHead><TableHead>Roll Off Date</TableHead>
                    <TableHead>Service Line</TableHead><TableHead>Location</TableHead><TableHead>Reason</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {results.map((r, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{r.EmployeeNo}</TableCell>
                      <TableCell>{r.CUserID || '-'}</TableCell>
                      <TableCell>{r.EmployeeName}</TableCell>
                      <TableCell>
                        <Badge className={r.Type === 'Roll On' ? "bg-pastel-mint text-accent-foreground" : "bg-pastel-peach text-foreground"}>{r.Type}</Badge>
                      </TableCell>
                      <TableCell>{r.RollOnDate || '-'}</TableCell>
                      <TableCell>{r.RollOffDate || '-'}</TableCell>
                      <TableCell>{getLookUpName(LOOKUP_IDS.SERVICE_LINE, r.ServiceLineID)}</TableCell>
                      <TableCell>{getLookUpName(LOOKUP_IDS.BASE_LOCATION, r.BaseLocationID)}</TableCell>
                      <TableCell>{getLookUpName(LOOKUP_IDS.ROLLOFF_REASON, r.RollOffReasonID)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <ArrowLeftRight className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Select a date range and click Generate to view roll on/off report.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default RollOnOffReport
