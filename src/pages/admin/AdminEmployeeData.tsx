/**
 * AdminEmployeeData.tsx
 * 
 * Admin page to search and edit employee data directly.
 * 
 * Backend endpoints:
 *   GET  /api/admin/employees?search=query
 *   PUT  /api/admin/employees/:employeeNo
 */

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Database, Search, Edit, Info, Save } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useLookup, LOOKUP_IDS, EMPLOYEE_STATUS } from "@/contexts/LookupContext"
import { Badge } from "@/components/ui/badge"

const API_BASE_URL = 'http://127.0.0.1:8000'

type EmployeeRecord = {
  EmployeeNo: string; CUserID: string; EmployeeName: string
  GenderID: number; ServiceLineID: number; BaseLocationID: number
  OrganizationID: number; ProductionLineID: number; EmployerID: number
  EmployeeSourceID: number; EmployeeStatusID: number
}

const AdminEmployeeData = () => {
  const { toast } = useToast()
  const { getLookUpName, getLookupItems } = useLookup()

  const [searchQuery, setSearchQuery] = useState("")
  const [employees, setEmployees] = useState<EmployeeRecord[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editEmployee, setEditEmployee] = useState<EmployeeRecord | null>(null)

  /** Search employees for admin editing */
  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      toast({ title: "Required", description: "Please enter a search query.", variant: "destructive" })
      return
    }
    setIsLoading(true)
    try {
      console.log('[AdminEmployee] 🔍 Searching:', searchQuery)
      const response = await fetch(`${API_BASE_URL}/api/admin/employees?search=${encodeURIComponent(searchQuery.trim())}`)
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const data = await response.json()
      setEmployees(Array.isArray(data) ? data : [])
      console.log('[AdminEmployee] ✅ Found:', data.length)
    } catch (error) {
      console.error('[AdminEmployee] ❌ Search failed:', error)
      toast({ title: "Error", description: "Failed to search employees.", variant: "destructive" })
    } finally { setIsLoading(false) }
  }

  /** Save edited employee data */
  const handleSave = async () => {
    if (!editEmployee) return
    // Validate required fields
    if (!editEmployee.EmployeeName?.trim()) {
      toast({ title: "Validation Error", description: "Employee name is required.", variant: "destructive" })
      return
    }
    try {
      console.log('[AdminEmployee] 💾 Saving employee:', editEmployee.EmployeeNo)
      const response = await fetch(`${API_BASE_URL}/api/admin/employees/${editEmployee.EmployeeNo}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editEmployee)
      })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      console.log('[AdminEmployee] ✅ Employee updated successfully')
      toast({ title: "Success", description: "Employee data updated." })
      setShowEditModal(false)
      handleSearch() // Refresh list
    } catch (error) {
      console.error('[AdminEmployee] ❌ Save failed:', error)
      toast({ title: "Error", description: "Failed to update employee data.", variant: "destructive" })
    }
  }

  const handleEditField = (field: keyof EmployeeRecord, value: string | number) => {
    if (!editEmployee) return
    const newValue = field.endsWith('ID') ? parseInt(String(value), 10) : String(value)
    setEditEmployee({ ...editEmployee, [field]: newValue })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Database className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold text-foreground">Employee Data Manager</h1>
        <Tooltip>
          <TooltipTrigger><Info className="h-4 w-4 text-muted-foreground" /></TooltipTrigger>
          <TooltipContent><p>Search and edit employee records. Changes are saved directly to the database.</p></TooltipContent>
        </Tooltip>
      </div>

      <Card className="bg-card/80 backdrop-blur-sm shadow-soft">
        <CardHeader>
          <CardTitle className="text-primary">Search Employee</CardTitle>
          <CardDescription>Find employees to edit their data</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <Input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Search by name, emp no, or CUser ID..." maxLength={100} />
            </div>
            <Button onClick={handleSearch} disabled={isLoading} className="bg-gradient-primary hover:shadow-hover gap-2">
              <Search className="h-4 w-4" />{isLoading ? 'Searching...' : 'Search'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card/80 backdrop-blur-sm shadow-soft">
        <CardHeader><CardTitle className="text-primary">Employees ({employees.length})</CardTitle></CardHeader>
        <CardContent>
          {employees.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Emp No</TableHead><TableHead>CUser ID</TableHead><TableHead>Name</TableHead>
                    <TableHead>Gender</TableHead><TableHead>Service Line</TableHead><TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {employees.map((emp, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{emp.EmployeeNo}</TableCell>
                      <TableCell>{emp.CUserID || '-'}</TableCell>
                      <TableCell>{emp.EmployeeName}</TableCell>
                      <TableCell>{getLookUpName(LOOKUP_IDS.GENDER, emp.GenderID)}</TableCell>
                      <TableCell>{getLookUpName(LOOKUP_IDS.SERVICE_LINE, emp.ServiceLineID)}</TableCell>
                      <TableCell>
                        <Badge className={emp.EmployeeStatusID === EMPLOYEE_STATUS.ACTIVE ? "bg-pastel-mint text-accent-foreground" : "bg-destructive text-destructive-foreground"}>
                          {emp.EmployeeStatusID === EMPLOYEE_STATUS.ACTIVE ? 'Active' : 'Inactive'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="outline" size="sm" onClick={() => { setEditEmployee({...emp}); setShowEditModal(true) }}>
                          <Edit className="h-3 w-3 mr-1" />Edit
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <Database className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Search for employees to edit their data.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Modal */}
      <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Employee: {editEmployee?.EmployeeNo}</DialogTitle>
            <DialogDescription>Modify employee data fields. All changes are saved to database on Save.</DialogDescription>
          </DialogHeader>
          {editEmployee && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
              <div className="space-y-2">
                <Label>Employee Name *</Label>
                <Input value={editEmployee.EmployeeName || ''} onChange={(e) => handleEditField('EmployeeName', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>CUser ID</Label>
                <Input value={editEmployee.CUserID || ''} onChange={(e) => handleEditField('CUserID', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Gender</Label>
                <Select value={String(editEmployee.GenderID || '')} onValueChange={(v) => handleEditField('GenderID', v)}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>{getLookupItems(LOOKUP_IDS.GENDER).map(i => <SelectItem key={i.LookUpValueID} value={String(i.LookUpValueID)}>{i.LookUpValueName}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Service Line</Label>
                <Select value={String(editEmployee.ServiceLineID || '')} onValueChange={(v) => handleEditField('ServiceLineID', v)}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>{getLookupItems(LOOKUP_IDS.SERVICE_LINE).map(i => <SelectItem key={i.LookUpValueID} value={String(i.LookUpValueID)}>{i.LookUpValueName}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Base Location</Label>
                <Select value={String(editEmployee.BaseLocationID || '')} onValueChange={(v) => handleEditField('BaseLocationID', v)}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>{getLookupItems(LOOKUP_IDS.BASE_LOCATION).map(i => <SelectItem key={i.LookUpValueID} value={String(i.LookUpValueID)}>{i.LookUpValueName}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Organization</Label>
                <Select value={String(editEmployee.OrganizationID || '')} onValueChange={(v) => handleEditField('OrganizationID', v)}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>{getLookupItems(LOOKUP_IDS.ORGANIZATION).map(i => <SelectItem key={i.LookUpValueID} value={String(i.LookUpValueID)}>{i.LookUpValueName}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Production Line</Label>
                <Select value={String(editEmployee.ProductionLineID || '')} onValueChange={(v) => handleEditField('ProductionLineID', v)}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>{getLookupItems(LOOKUP_IDS.PRODUCTION_LINE).map(i => <SelectItem key={i.LookUpValueID} value={String(i.LookUpValueID)}>{i.LookUpValueName}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Employer</Label>
                <Select value={String(editEmployee.EmployerID || '')} onValueChange={(v) => handleEditField('EmployerID', v)}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>{getLookupItems(LOOKUP_IDS.EMPLOYER).map(i => <SelectItem key={i.LookUpValueID} value={String(i.LookUpValueID)}>{i.LookUpValueName}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditModal(false)}>Cancel</Button>
            <Button onClick={handleSave} className="bg-gradient-primary gap-2"><Save className="h-4 w-4" />Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default AdminEmployeeData
