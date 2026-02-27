/**
 * AdminLookupManager.tsx
 * 
 * Admin page to manage all lookup/reference data tables.
 * Allows CRUD operations on lookup values used across the application.
 * 
 * Backend endpoints:
 *   GET    /api/admin/lookup-values?categoryId=N
 *   POST   /api/admin/lookup-values  (create)
 *   PUT    /api/admin/lookup-values/:id  (update)
 *   DELETE /api/admin/lookup-values/:id  (delete)
 */

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Settings, Plus, Edit, Trash2, RefreshCw, Info } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useLookup, LOOKUP_IDS } from "@/contexts/LookupContext"

const API_BASE_URL = 'http://127.0.0.1:8000'

// Map of all manageable lookup categories
const LOOKUP_CATEGORIES = [
  { id: LOOKUP_IDS.EMPLOYER, name: "Employer" },
  { id: LOOKUP_IDS.SERVICE_LINE, name: "Service Line" },
  { id: LOOKUP_IDS.BASE_LOCATION, name: "Base Location" },
  { id: LOOKUP_IDS.ROLLOFF, name: "Roll Off Status" },
  { id: LOOKUP_IDS.EMPLOYEE_SOURCE, name: "Employee Source" },
  { id: LOOKUP_IDS.ROLLOFF_REASON, name: "Roll Off Reason" },
  { id: LOOKUP_IDS.ROLLOFF_REMARKS, name: "Roll Off Remarks" },
  { id: LOOKUP_IDS.GENDER, name: "Gender" },
  { id: LOOKUP_IDS.ORGANIZATION, name: "Organization" },
  { id: LOOKUP_IDS.PRODUCTION_LINE, name: "Production Line" },
]

const AdminLookupManager = () => {
  const { toast } = useToast()
  const { getLookupItems, refreshLookupData } = useLookup()

  const [selectedCategory, setSelectedCategory] = useState("")
  const [items, setItems] = useState<Array<{ LookUpValueID: number; LookUpValueName: string }>>([])
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editItem, setEditItem] = useState<{ id: number; name: string }>({ id: 0, name: "" })
  const [newItemName, setNewItemName] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  // Load items for selected category
  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategory(categoryId)
    const lookupItems = getLookupItems(parseInt(categoryId))
    setItems(lookupItems)
    console.log(`[AdminLookup] 📋 Loaded ${lookupItems.length} items for category ${categoryId}`)
  }

  // Add new lookup value
  const handleAdd = async () => {
    if (!newItemName.trim()) {
      toast({ title: "Validation Error", description: "Name cannot be empty.", variant: "destructive" })
      return
    }
    // Validate: no special characters that could cause issues
    if (!/^[a-zA-Z0-9\s\-_.()]+$/.test(newItemName.trim())) {
      toast({ title: "Validation Error", description: "Name contains invalid characters. Use only letters, numbers, spaces, hyphens, dots, underscores, and parentheses.", variant: "destructive" })
      return
    }
    setIsLoading(true)
    try {
      console.log('[AdminLookup] ➕ Adding lookup value:', newItemName, 'to category:', selectedCategory)
      const response = await fetch(`${API_BASE_URL}/api/admin/lookup-values`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ CategoryID: parseInt(selectedCategory), LookUpValueName: newItemName.trim() })
      })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      console.log('[AdminLookup] ✅ Value added successfully')
      toast({ title: "Success", description: `"${newItemName}" added successfully.` })
      setNewItemName("")
      setShowAddModal(false)
      await refreshLookupData()
      handleCategoryChange(selectedCategory)
    } catch (error) {
      console.error('[AdminLookup] ❌ Add failed:', error)
      toast({ title: "Error", description: "Failed to add lookup value.", variant: "destructive" })
    } finally { setIsLoading(false) }
  }

  // Update lookup value
  const handleUpdate = async () => {
    if (!editItem.name.trim()) {
      toast({ title: "Validation Error", description: "Name cannot be empty.", variant: "destructive" })
      return
    }
    setIsLoading(true)
    try {
      console.log('[AdminLookup] ✏️ Updating lookup value:', editItem.id, 'to:', editItem.name)
      const response = await fetch(`${API_BASE_URL}/api/admin/lookup-values/${editItem.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ LookUpValueName: editItem.name.trim() })
      })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      console.log('[AdminLookup] ✅ Value updated successfully')
      toast({ title: "Success", description: "Lookup value updated." })
      setShowEditModal(false)
      await refreshLookupData()
      handleCategoryChange(selectedCategory)
    } catch (error) {
      console.error('[AdminLookup] ❌ Update failed:', error)
      toast({ title: "Error", description: "Failed to update lookup value.", variant: "destructive" })
    } finally { setIsLoading(false) }
  }

  // Delete lookup value
  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"? This may affect existing records.`)) return
    try {
      console.log('[AdminLookup] 🗑️ Deleting lookup value:', id)
      const response = await fetch(`${API_BASE_URL}/api/admin/lookup-values/${id}`, { method: 'DELETE' })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      console.log('[AdminLookup] ✅ Value deleted')
      toast({ title: "Deleted", description: `"${name}" has been removed.` })
      await refreshLookupData()
      handleCategoryChange(selectedCategory)
    } catch (error) {
      console.error('[AdminLookup] ❌ Delete failed:', error)
      toast({ title: "Error", description: "Failed to delete lookup value.", variant: "destructive" })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Settings className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold text-foreground">Lookup Data Manager</h1>
        <Tooltip>
          <TooltipTrigger><Info className="h-4 w-4 text-muted-foreground" /></TooltipTrigger>
          <TooltipContent className="max-w-xs">
            <p>Manage all lookup/reference data used across the application. Changes here will affect dropdown options in all modules.</p>
          </TooltipContent>
        </Tooltip>
      </div>

      <Card className="bg-card/80 backdrop-blur-sm shadow-soft">
        <CardHeader>
          <CardTitle className="text-primary">Select Category</CardTitle>
          <CardDescription>Choose a lookup category to view and manage its values</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 items-end">
            <div className="flex-1 max-w-sm space-y-2">
              <Label>Lookup Category</Label>
              <Select value={selectedCategory} onValueChange={handleCategoryChange}>
                <SelectTrigger><SelectValue placeholder="Select a category..." /></SelectTrigger>
                <SelectContent>
                  {LOOKUP_CATEGORIES.map(cat => (
                    <SelectItem key={cat.id} value={String(cat.id)}>{cat.name} (ID: {cat.id})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {selectedCategory && (
              <>
                <Button onClick={() => setShowAddModal(true)} className="bg-gradient-primary hover:shadow-hover gap-2">
                  <Plus className="h-4 w-4" />Add Value
                </Button>
                <Button variant="outline" onClick={() => { refreshLookupData(); handleCategoryChange(selectedCategory) }} className="gap-2">
                  <RefreshCw className="h-4 w-4" />Refresh
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {selectedCategory && (
        <Card className="bg-card/80 backdrop-blur-sm shadow-soft">
          <CardHeader>
            <CardTitle className="text-primary">
              {LOOKUP_CATEGORIES.find(c => c.id === parseInt(selectedCategory))?.name} Values ({items.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead><TableHead>Name</TableHead><TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map(item => (
                  <TableRow key={item.LookUpValueID}>
                    <TableCell className="font-medium">{item.LookUpValueID}</TableCell>
                    <TableCell>{item.LookUpValueName}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-2 justify-end">
                        <Button variant="outline" size="sm" onClick={() => { setEditItem({ id: item.LookUpValueID, name: item.LookUpValueName }); setShowEditModal(true) }}>
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button variant="outline" size="sm" className="text-destructive" onClick={() => handleDelete(item.LookUpValueID, item.LookUpValueName)}>
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {items.length === 0 && (
                  <TableRow><TableCell colSpan={3} className="text-center text-muted-foreground py-8">No values found for this category.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Add Modal */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add New Lookup Value</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Value Name *</Label>
              <Input value={newItemName} onChange={(e) => setNewItemName(e.target.value)} placeholder="Enter value name" maxLength={100} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddModal(false)}>Cancel</Button>
            <Button onClick={handleAdd} disabled={isLoading} className="bg-gradient-primary">{isLoading ? 'Adding...' : 'Add'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Modal */}
      <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Lookup Value</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Value Name *</Label>
              <Input value={editItem.name} onChange={(e) => setEditItem({ ...editItem, name: e.target.value })} maxLength={100} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditModal(false)}>Cancel</Button>
            <Button onClick={handleUpdate} disabled={isLoading} className="bg-gradient-primary">{isLoading ? 'Saving...' : 'Save'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default AdminLookupManager
