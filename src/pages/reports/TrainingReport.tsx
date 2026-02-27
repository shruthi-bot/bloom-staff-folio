/**
 * TrainingReport.tsx
 * 
 * Report for training attended and imparted by employees.
 * 
 * Backend endpoint: GET /api/reports/training
 * SQL Reference:
 *   SELECT e.EmployeeNo, e.CUserID, e.EmployeeName,
 *          t.CourseName, t.TrainingType, t.Faculty,
 *          t.StartDate, t.EndDate, t.TotalDuration, t.Type
 *   FROM Employee e
 *   JOIN Training t ON e.EmployeeNo = t.EmployeeNo
 *   ORDER BY t.StartDate DESC
 */

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { GraduationCap, Search, Download } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

const API_BASE_URL = 'http://127.0.0.1:8000'

type TrainingRecord = {
  EmployeeNo: string; CUserID: string; EmployeeName: string
  CourseName: string; TrainingType: string; Faculty: string
  StartDate: string; EndDate: string; TotalDuration: string
  Type: string // 'Attended' or 'Imparted'
}

const TrainingReport = () => {
  const { toast } = useToast()
  const [searchQuery, setSearchQuery] = useState("")
  const [typeFilter, setTypeFilter] = useState("all")
  const [results, setResults] = useState<TrainingRecord[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const handleGenerate = async () => {
    setIsLoading(true)
    try {
      const params = new URLSearchParams()
      if (searchQuery.trim()) params.set('search', searchQuery.trim())
      if (typeFilter !== 'all') params.set('type', typeFilter)
      const url = `${API_BASE_URL}/reports/training${params.toString() ? '?' + params.toString() : ''}`
      console.log('[TrainingReport] 📊 Generating report...')
      const response = await fetch(url)
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const data = await response.json()
      setResults(Array.isArray(data) ? data : [])
      console.log('[TrainingReport] ✅ Results:', data.length)
      toast({ title: "Report Generated", description: `${data.length} training record(s) found.` })
    } catch (error) {
      console.error('[TrainingReport] ❌ Failed:', error)
      toast({ title: "Error", description: "Failed to generate training report.", variant: "destructive" })
    } finally { setIsLoading(false) }
  }

  const handleExport = () => {
    if (results.length === 0) return
    const headers = ['Emp No','CUser ID','Name','Course','Type','Faculty','Start Date','End Date','Duration','Category']
    const rows = results.map(r => [r.EmployeeNo, r.CUserID, r.EmployeeName, r.CourseName, r.TrainingType,
      r.Faculty, r.StartDate, r.EndDate, r.TotalDuration, r.Type].join(','))
    const blob = new Blob([[headers.join(','), ...rows].join('\n')], { type: 'text/csv' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob)
    a.download = `training_report_${new Date().toISOString().split('T')[0]}.csv`; a.click()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <GraduationCap className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold text-foreground">Training Report</h1>
      </div>

      <Card className="bg-card/80 backdrop-blur-sm shadow-soft">
        <CardHeader>
          <CardTitle className="text-primary">Filters</CardTitle>
          <CardDescription>Filter training records by employee or training type</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[200px] space-y-2">
              <Label>Search</Label>
              <Input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Employee name, course name..." maxLength={100} />
            </div>
            <div className="w-[180px] space-y-2">
              <Label>Category</Label>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="attended">Attended</SelectItem>
                  <SelectItem value="imparted">Imparted</SelectItem>
                </SelectContent>
              </Select>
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
        <CardHeader><CardTitle className="text-primary">Training Records ({results.length})</CardTitle></CardHeader>
        <CardContent>
          {results.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Emp No</TableHead><TableHead>CUser ID</TableHead><TableHead>Name</TableHead>
                    <TableHead>Course</TableHead><TableHead>Training Type</TableHead><TableHead>Faculty</TableHead>
                    <TableHead>Start</TableHead><TableHead>End</TableHead><TableHead>Duration</TableHead>
                    <TableHead>Category</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {results.map((r, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{r.EmployeeNo}</TableCell>
                      <TableCell>{r.CUserID || '-'}</TableCell>
                      <TableCell>{r.EmployeeName}</TableCell>
                      <TableCell>{r.CourseName}</TableCell>
                      <TableCell>{r.TrainingType}</TableCell>
                      <TableCell>{r.Faculty}</TableCell>
                      <TableCell>{r.StartDate}</TableCell>
                      <TableCell>{r.EndDate}</TableCell>
                      <TableCell>{r.TotalDuration}</TableCell>
                      <TableCell>
                        <Badge className={r.Type === 'Attended' ? "bg-pastel-sky text-foreground" : "bg-pastel-mint text-accent-foreground"}>
                          {r.Type}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <GraduationCap className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Click "Generate" to view training report.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default TrainingReport
