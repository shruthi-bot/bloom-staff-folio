/**
 * CertificationReport.tsx
 * 
 * Report showing certification details across employees.
 * 
 * Backend endpoint: GET /api/reports/certifications
 * SQL Reference:
 *   SELECT e.EmployeeNo, e.CUserID, e.EmployeeName,
 *          c.CertificationAuthority, c.CertificationTitle,
 *          c.CertificationType, c.CertificationDate, c.Status
 *   FROM Employee e
 *   JOIN Certification c ON e.EmployeeNo = c.EmployeeNo
 *   ORDER BY c.CertificationDate DESC
 */

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Award, Search, Download } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

const API_BASE_URL = 'http://127.0.0.1:8000'

type CertRecord = {
  EmployeeNo: string; CUserID: string; EmployeeName: string
  CertificationAuthority: string; CertificationTitle: string
  CertificationType: string; CertificationDate: string; Status: string
}

const CertificationReport = () => {
  const { toast } = useToast()
  const [searchQuery, setSearchQuery] = useState("")
  const [results, setResults] = useState<CertRecord[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const handleGenerate = async () => {
    setIsLoading(true)
    try {
      const url = searchQuery.trim()
        ? `${API_BASE_URL}/reports/certifications?search=${encodeURIComponent(searchQuery.trim())}`
        : `${API_BASE_URL}/reports/certifications`
      console.log('[CertificationReport] 📊 Generating report...')
      const response = await fetch(url)
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const data = await response.json()
      setResults(Array.isArray(data) ? data : [])
      console.log('[CertificationReport] ✅ Results:', data.length)
      toast({ title: "Report Generated", description: `${data.length} certification(s) found.` })
    } catch (error) {
      console.error('[CertificationReport] ❌ Failed:', error)
      toast({ title: "Error", description: "Failed to generate certification report.", variant: "destructive" })
    } finally { setIsLoading(false) }
  }

  const handleExport = () => {
    if (results.length === 0) return
    const headers = ['Emp No','CUser ID','Name','Authority','Title','Type','Date','Status']
    const rows = results.map(r => [r.EmployeeNo, r.CUserID, r.EmployeeName, r.CertificationAuthority,
      r.CertificationTitle, r.CertificationType, r.CertificationDate, r.Status].join(','))
    const blob = new Blob([[headers.join(','), ...rows].join('\n')], { type: 'text/csv' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob)
    a.download = `certification_report_${new Date().toISOString().split('T')[0]}.csv`; a.click()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Award className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold text-foreground">Certification Report</h1>
      </div>

      <Card className="bg-card/80 backdrop-blur-sm shadow-soft">
        <CardHeader>
          <CardTitle className="text-primary">Filter</CardTitle>
          <CardDescription>Search certifications by employee name, number or certification title</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 items-end">
            <div className="flex-1 space-y-2">
              <Label>Search (Optional)</Label>
              <Input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by name, emp no, or certification..." maxLength={100} />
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
        <CardHeader><CardTitle className="text-primary">Certification Details ({results.length})</CardTitle></CardHeader>
        <CardContent>
          {results.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Emp No</TableHead><TableHead>CUser ID</TableHead><TableHead>Name</TableHead>
                    <TableHead>Authority</TableHead><TableHead>Title</TableHead><TableHead>Type</TableHead>
                    <TableHead>Date</TableHead><TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {results.map((r, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{r.EmployeeNo}</TableCell>
                      <TableCell>{r.CUserID || '-'}</TableCell>
                      <TableCell>{r.EmployeeName}</TableCell>
                      <TableCell>{r.CertificationAuthority}</TableCell>
                      <TableCell>{r.CertificationTitle}</TableCell>
                      <TableCell>{r.CertificationType}</TableCell>
                      <TableCell>{r.CertificationDate}</TableCell>
                      <TableCell>
                        <Badge className={r.Status === 'Active' ? "bg-pastel-mint text-accent-foreground" : "bg-pastel-peach text-foreground"}>
                          {r.Status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <Award className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Click "Generate" to view certification report.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default CertificationReport
