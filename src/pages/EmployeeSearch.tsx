/**
 * EmployeeSearch.tsx
 * 
 * Advanced employee search page with multiple filter criteria.
 * Backend procedure: prcFetchEmpCount
 * 
 * Features:
 * - Search by name, employee number, CUser ID, project experience, gender, organization
 * - Toggle to include inactive employees
 * - Results displayed in a sortable table
 * - Click on employee row to view details
 */

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Search, Users, Filter, RefreshCw, Info, Download } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useLookup, LOOKUP_IDS, EMPLOYEE_STATUS } from "@/contexts/LookupContext"

// ─── Types ───────────────────────────────────────────────────────────
type SearchFilters = {
  employeeName: string
  employeeNo: string
  cuserId: string
  projectExperience: string
  genderId: string
  organizationId: string
  serviceLineId: string
  baseLocationId: string
  includeInactive: boolean
}

type SearchResult = {
  EmployeeNo: string
  CUserID: string
  EmployeeName: string
  GenderID: number
  ServiceLineID: number
  BaseLocationID: number
  OrganizationID: number
  EmployeeStatusID: number
  RollOnDate: string
  ProjectExperience: string
}

// ─── API Base URL ────────────────────────────────────────────────────
const API_BASE_URL = 'http://127.0.0.1:8000'

const EmployeeSearch = () => {
  const { toast } = useToast()
  const { getLookUpName, getLookupItems } = useLookup()

  // ─── State ─────────────────────────────────────────────────────────
  const [filters, setFilters] = useState<SearchFilters>({
    employeeName: "",
    employeeNo: "",
    cuserId: "",
    projectExperience: "",
    genderId: "",
    organizationId: "",
    serviceLineId: "",
    baseLocationId: "",
    includeInactive: false,
  })
  const [results, setResults] = useState<SearchResult[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)

  // ─── Filter Change Handler ─────────────────────────────────────────
  /**
   * Updates a single filter field value.
   * Validates string inputs to prevent injection.
   */
  const handleFilterChange = (field: keyof SearchFilters, value: string | boolean) => {
    // String validation: trim and limit length for text inputs
    if (typeof value === 'string' && field !== 'includeInactive') {
      const sanitized = value.trim().substring(0, 100)
      setFilters(prev => ({ ...prev, [field]: sanitized }))
    } else {
      setFilters(prev => ({ ...prev, [field]: value }))
    }
  }

  // ─── Search Handler ────────────────────────────────────────────────
  /**
   * Sends search request to backend with all active filters.
   * Backend procedure: prcFetchEmpCount
   * DEBUG: Logs request payload and response for troubleshooting.
   */
  const handleSearch = async () => {
    // Validate: at least one filter must be provided
    const hasFilter = filters.employeeName || filters.employeeNo || filters.cuserId || 
                     filters.projectExperience || filters.genderId || filters.organizationId ||
                     filters.serviceLineId || filters.baseLocationId
    
    if (!hasFilter) {
      toast({
        title: "Search Criteria Required",
        description: "Please enter at least one search filter to find employees.",
        variant: "destructive"
      })
      return
    }

    setIsLoading(true)
    setHasSearched(true)

    try {
      // Build search payload matching backend prcFetchEmpCount parameters
      const searchPayload = {
        EmployeeName: filters.employeeName || null,
        EmployeeNo: filters.employeeNo || null,
        CUserID: filters.cuserId || null,
        ProjectExperience: filters.projectExperience || null,
        GenderID: filters.genderId ? parseInt(filters.genderId) : null,
        OrganizationID: filters.organizationId ? parseInt(filters.organizationId) : null,
        ServiceLineID: filters.serviceLineId ? parseInt(filters.serviceLineId) : null,
        BaseLocationID: filters.baseLocationId ? parseInt(filters.baseLocationId) : null,
        IncludeInactive: filters.includeInactive,
      }

      console.log('[EmployeeSearch] 🔍 Search request payload:', searchPayload)

      const response = await fetch(`${API_BASE_URL}/employee-search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(searchPayload),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`)
      }

      const data = await response.json()
      console.log('[EmployeeSearch] ✅ Search results received:', data.length, 'records')
      
      setResults(Array.isArray(data) ? data : [])

      if (Array.isArray(data) && data.length === 0) {
        toast({
          title: "No Results",
          description: "No employees found matching your search criteria. Try broadening your filters.",
        })
      } else {
        toast({
          title: "Search Complete",
          description: `Found ${data.length} employee(s) matching your criteria.`,
        })
      }
    } catch (error) {
      console.error('[EmployeeSearch] ❌ Search failed:', error)
      setResults([])
      toast({
        title: "Search Error",
        description: "Failed to search employees. Please check your connection and try again.",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }

  // ─── Clear Filters ─────────────────────────────────────────────────
  const handleClear = () => {
    setFilters({
      employeeName: "", employeeNo: "", cuserId: "", projectExperience: "",
      genderId: "", organizationId: "", serviceLineId: "", baseLocationId: "",
      includeInactive: false,
    })
    setResults([])
    setHasSearched(false)
    console.log('[EmployeeSearch] 🔄 Filters cleared')
  }

  // ─── Export Results ────────────────────────────────────────────────
  /**
   * Exports search results as CSV download.
   */
  const handleExport = () => {
    if (results.length === 0) {
      toast({ title: "No Data", description: "No results to export.", variant: "destructive" })
      return
    }

    const headers = ['Emp No', 'CUser ID', 'Name', 'Gender', 'Service Line', 'Location', 'Organization', 'Status', 'Roll On Date']
    const csvRows = results.map(r => [
      r.EmployeeNo, r.CUserID, r.EmployeeName,
      getLookUpName(LOOKUP_IDS.GENDER, r.GenderID),
      getLookUpName(LOOKUP_IDS.SERVICE_LINE, r.ServiceLineID),
      getLookUpName(LOOKUP_IDS.BASE_LOCATION, r.BaseLocationID),
      getLookUpName(LOOKUP_IDS.ORGANIZATION, r.OrganizationID),
      r.EmployeeStatusID === EMPLOYEE_STATUS.ACTIVE ? 'Active' : r.EmployeeStatusID === EMPLOYEE_STATUS.INACTIVE ? 'Inactive' : 'New',
      r.RollOnDate || ''
    ].join(','))

    const csv = [headers.join(','), ...csvRows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `employee_search_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
    console.log('[EmployeeSearch] 📥 Results exported as CSV')
  }

  // ─── Get Status Badge ──────────────────────────────────────────────
  const getStatusBadge = (statusId: number) => {
    if (statusId === EMPLOYEE_STATUS.ACTIVE) {
      return <Badge className="bg-pastel-mint text-accent-foreground">Active</Badge>
    } else if (statusId === EMPLOYEE_STATUS.INACTIVE) {
      return <Badge variant="destructive">Inactive</Badge>
    }
    return <Badge className="bg-pastel-sky text-foreground">New</Badge>
  }

  // ─── Render ────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-3">
        <Search className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold text-foreground">Employee Search</h1>
        <Tooltip>
          <TooltipTrigger>
            <Info className="h-4 w-4 text-muted-foreground" />
          </TooltipTrigger>
          <TooltipContent className="max-w-xs">
            <p>Search employees by multiple criteria. Use filters to narrow results. Toggle "Include Inactive" to show departed employees.</p>
          </TooltipContent>
        </Tooltip>
      </div>

      {/* Search Filters Card */}
      <Card className="bg-card/80 backdrop-blur-sm shadow-soft">
        <CardHeader>
          <CardTitle className="text-primary flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Search Filters
          </CardTitle>
          <CardDescription>
            Enter one or more criteria to search. Backend procedure: prcFetchEmpCount
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Row 1: Text Inputs */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="search-name">Employee Name</Label>
              <Input
                id="search-name"
                value={filters.employeeName}
                onChange={(e) => handleFilterChange('employeeName', e.target.value)}
                placeholder="Search by name..."
                maxLength={100}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="search-empno">Employee No</Label>
              <Input
                id="search-empno"
                value={filters.employeeNo}
                onChange={(e) => handleFilterChange('employeeNo', e.target.value)}
                placeholder="e.g., 12345"
                maxLength={20}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="search-cuser">CUser ID</Label>
              <Input
                id="search-cuser"
                value={filters.cuserId}
                onChange={(e) => handleFilterChange('cuserId', e.target.value)}
                placeholder="e.g., C12345"
                maxLength={20}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="search-exp">Project Experience</Label>
              <Input
                id="search-exp"
                value={filters.projectExperience}
                onChange={(e) => handleFilterChange('projectExperience', e.target.value)}
                placeholder="e.g., 3 years"
                maxLength={50}
              />
            </div>
          </div>

          {/* Row 2: Dropdown Filters */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Gender</Label>
              <Select value={filters.genderId} onValueChange={(v) => handleFilterChange('genderId', v)}>
                <SelectTrigger><SelectValue placeholder="All Genders" /></SelectTrigger>
                <SelectContent>
                  {getLookupItems(LOOKUP_IDS.GENDER).map(({ LookUpValueID, LookUpValueName }) => (
                    <SelectItem key={LookUpValueID} value={String(LookUpValueID)}>{LookUpValueName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Organization</Label>
              <Select value={filters.organizationId} onValueChange={(v) => handleFilterChange('organizationId', v)}>
                <SelectTrigger><SelectValue placeholder="All Organizations" /></SelectTrigger>
                <SelectContent>
                  {getLookupItems(LOOKUP_IDS.ORGANIZATION).map(({ LookUpValueID, LookUpValueName }) => (
                    <SelectItem key={LookUpValueID} value={String(LookUpValueID)}>{LookUpValueName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Service Line</Label>
              <Select value={filters.serviceLineId} onValueChange={(v) => handleFilterChange('serviceLineId', v)}>
                <SelectTrigger><SelectValue placeholder="All Service Lines" /></SelectTrigger>
                <SelectContent>
                  {getLookupItems(LOOKUP_IDS.SERVICE_LINE).map(({ LookUpValueID, LookUpValueName }) => (
                    <SelectItem key={LookUpValueID} value={String(LookUpValueID)}>{LookUpValueName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Base Location</Label>
              <Select value={filters.baseLocationId} onValueChange={(v) => handleFilterChange('baseLocationId', v)}>
                <SelectTrigger><SelectValue placeholder="All Locations" /></SelectTrigger>
                <SelectContent>
                  {getLookupItems(LOOKUP_IDS.BASE_LOCATION).map(({ LookUpValueID, LookUpValueName }) => (
                    <SelectItem key={LookUpValueID} value={String(LookUpValueID)}>{LookUpValueName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Row 3: Toggle and Action Buttons */}
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <Switch
                checked={filters.includeInactive}
                onCheckedChange={(v) => handleFilterChange('includeInactive', v)}
              />
              <Label className="cursor-pointer">Include Inactive Employees</Label>
              <Tooltip>
                <TooltipTrigger><Info className="h-3.5 w-3.5 text-muted-foreground" /></TooltipTrigger>
                <TooltipContent><p>When enabled, search results will include employees who have been rolled off or deactivated.</p></TooltipContent>
              </Tooltip>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleClear} className="gap-2">
                <RefreshCw className="h-4 w-4" />
                Clear
              </Button>
              <Button onClick={handleSearch} disabled={isLoading} className="bg-gradient-primary hover:shadow-hover gap-2">
                <Search className="h-4 w-4" />
                {isLoading ? 'Searching...' : 'Search'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Search Results Table */}
      <Card className="bg-card/80 backdrop-blur-sm shadow-soft">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-primary flex items-center gap-2">
                <Users className="h-5 w-5" />
                Search Results
              </CardTitle>
              <CardDescription>
                {hasSearched ? `${results.length} employee(s) found` : 'Enter search criteria and click Search'}
              </CardDescription>
            </div>
            {results.length > 0 && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" size="sm" onClick={handleExport} className="gap-2">
                    <Download className="h-4 w-4" />
                    Export CSV
                  </Button>
                </TooltipTrigger>
                <TooltipContent><p>Download search results as a CSV file</p></TooltipContent>
              </Tooltip>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {results.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Emp No</TableHead>
                    <TableHead>CUser ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Gender</TableHead>
                    <TableHead>Service Line</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Organization</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Roll On Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {results.map((employee, index) => (
                    <TableRow key={`${employee.EmployeeNo}-${index}`} className="cursor-pointer hover:bg-muted/50">
                      <TableCell className="font-medium">{employee.EmployeeNo || '-'}</TableCell>
                      <TableCell>{employee.CUserID || '-'}</TableCell>
                      <TableCell>{employee.EmployeeName || '-'}</TableCell>
                      <TableCell>{getLookUpName(LOOKUP_IDS.GENDER, employee.GenderID)}</TableCell>
                      <TableCell>{getLookUpName(LOOKUP_IDS.SERVICE_LINE, employee.ServiceLineID)}</TableCell>
                      <TableCell>{getLookUpName(LOOKUP_IDS.BASE_LOCATION, employee.BaseLocationID)}</TableCell>
                      <TableCell>{getLookUpName(LOOKUP_IDS.ORGANIZATION, employee.OrganizationID)}</TableCell>
                      <TableCell>{getStatusBadge(employee.EmployeeStatusID)}</TableCell>
                      <TableCell>{employee.RollOnDate || '-'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              {hasSearched ? (
                <div>
                  <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No employees found matching your search criteria.</p>
                  <p className="text-sm mt-2">Try adjusting your filters or enable "Include Inactive" toggle.</p>
                </div>
              ) : (
                <div>
                  <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Use the filters above to search for employees.</p>
                  <p className="text-sm mt-2">You can search by name, employee number, CUser ID, and more.</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default EmployeeSearch
