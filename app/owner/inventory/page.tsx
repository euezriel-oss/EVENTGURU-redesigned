'use client'

import React, { useEffect, useState } from 'react'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { useFeedback } from '@/components/FeedbackProvider'
import { Dialog } from '@/components/Dialog'
import {
  Package,
  Plus,
  Edit2,
  Trash2,
  DollarSign,
  Calculator,
  Loader,
  Save,
  Shield,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Search,
  Filter,
  TrendingUp,
  Minus,
} from 'lucide-react'

interface InventoryItem {
  id: string
  name: string
  quantityAvailable: number
  quantityReserved: number
  createdAt: string
  updatedAt: string
}

interface BookingExpense {
  id: string
  bookingId: string
  description: string
  amount: number
  createdAt: string
  booking?: {
    id: string
    eventDate: string
    venue: string
    status: string
    client: {
      firstName: string
      lastName: string
    }
    package?: { name: string } | null
  }
}

interface BookingWithExpenses {
  id: string
  eventDate: string
  venue: string
  status: string
  client: {
    firstName: string
    lastName: string
  }
  package?: { name: string } | null
  expenses: BookingExpense[]
}

export default function OwnerInventoryPage() {
  const { toast, confirm: askConfirmation } = useFeedback()
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([])
  const [bookings, setBookings] = useState<BookingWithExpenses[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'inventory' | 'expenses'>('inventory')
  const [searchQuery, setSearchQuery] = useState('')
  const [expandedBookingId, setExpandedBookingId] = useState<string | null>(null)

  // Modal state
  const [modalOpen, setModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<InventoryItem | BookingExpense | null>(null)
  const [itemType, setItemType] = useState<'inventory' | 'expense'>('inventory')
  const [name, setName] = useState('')
  const [quantityAvailable, setQuantityAvailable] = useState(0)
  const [quantityReserved, setQuantityReserved] = useState(0)
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState(0)
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchInventoryData()
  }, [])

  const fetchInventoryData = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/owner/inventory')
      const data = await res.json()
      if (res.ok) {
        setInventoryItems(data.inventoryItems || [])
        setBookings(data.bookings || [])
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenCreateModal = (type: 'inventory' | 'expense', bookingId?: string) => {
    setItemType(type)
    setEditingItem(null)
    if (type === 'inventory') {
      setName('')
      setQuantityAvailable(0)
      setQuantityReserved(0)
    } else {
      setDescription('')
      setAmount(0)
      setSelectedBookingId(bookingId || '')
    }
    setModalOpen(true)
  }

  const handleOpenEditModal = (item: InventoryItem | BookingExpense, type: 'inventory' | 'expense') => {
    setItemType(type)
    setEditingItem(item)
    if (type === 'inventory') {
      const invItem = item as InventoryItem
      setName(invItem.name)
      setQuantityAvailable(invItem.quantityAvailable)
      setQuantityReserved(invItem.quantityReserved)
    } else {
      const expItem = item as BookingExpense
      setDescription(expItem.description)
      setAmount(expItem.amount)
      setSelectedBookingId(expItem.bookingId)
    }
    setModalOpen(true)
  }

  const handleCloseModal = () => {
    setModalOpen(false)
    setEditingItem(null)
    setName('')
    setQuantityAvailable(0)
    setQuantityReserved(0)
    setDescription('')
    setAmount(0)
    setSelectedBookingId(null)
  }

  const handleSubmitItem = async () => {
    setSubmitting(true)
    try {
      let response: Response
      if (itemType === 'inventory') {
        if (!name.trim()) {
          toast('Item name is required.', 'error')
          return
        }
        if (editingItem) {
          response = await fetch('/api/owner/inventory', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              type: 'inventory',
              id: editingItem.id,
              name,
              quantityAvailable,
              quantityReserved,
            }),
          })
        } else {
          response = await fetch('/api/owner/inventory', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              type: 'inventory',
              name,
              quantityAvailable,
            }),
          })
        }
      } else {
        if (!description.trim() || amount <= 0 || !selectedBookingId) {
          toast('All fields are required.', 'error')
          return
        }
        if (editingItem) {
          response = await fetch('/api/owner/inventory', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              type: 'expense',
              id: editingItem.id,
              description,
              amount,
            }),
          })
        } else {
          response = await fetch('/api/owner/inventory', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              type: 'expense',
              bookingId: selectedBookingId,
              description,
              amount,
            }),
          })
        }
      }
      const data: { error?: string } | null = await response.json().catch(() => null)
      if (!response.ok) throw new Error(data?.error || 'Could not save this item.')
      handleCloseModal()
      toast(editingItem ? 'Changes saved.' : itemType === 'inventory' ? 'Inventory item added.' : 'Expense added.')
      await fetchInventoryData()
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Error saving item.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteItem = async (id: string, type: 'inventory' | 'expense') => {
    if (!(await askConfirmation({
      title: type === 'inventory' ? 'Delete this inventory item?' : 'Delete this expense?',
      description: 'This removes it from your records. This action cannot be undone.',
      confirmLabel: 'Delete',
      destructive: true,
    }))) return
    try {
      const res = await fetch(`/api/owner/inventory?type=${type}&id=${id}`, {
        method: 'DELETE',
      })
      const data: { error?: string } | null = await res.json().catch(() => null)
      if (!res.ok) throw new Error(data?.error || 'Could not delete this item.')
      toast(type === 'inventory' ? 'Inventory item deleted.' : 'Expense deleted.')
      await fetchInventoryData()
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Error deleting item.', 'error')
    }
  }

  const filteredInventoryItems = inventoryItems.filter((item) => {
    const searchLower = searchQuery.toLowerCase()
    return (
      !searchQuery ||
      item.name.toLowerCase().includes(searchLower)
    )
  })

  const filteredBookings = bookings
    .filter((b) => {
      const searchLower = searchQuery.toLowerCase()
      return (
        !searchQuery ||
        b.client.firstName.toLowerCase().includes(searchLower) ||
        b.client.lastName.toLowerCase().includes(searchLower) ||
        b.venue.toLowerCase().includes(searchLower) ||
        (b.package?.name && b.package.name.toLowerCase().includes(searchLower)) ||
        b.expenses.some((e) => e.description.toLowerCase().includes(searchLower))
      )
    })
    .map((b) => ({
      ...b,
      totalExpenses: b.expenses.reduce((sum, e) => sum + e.amount, 0),
    }))

  const totalInventoryValue = inventoryItems.reduce((sum, item) => sum + item.quantityAvailable * 1, 0) // placeholder

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex-1 w-full space-y-6">
        {/* Header */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-soft border border-teal/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-semibold text-teal mb-1">
              <Shield className="w-4 h-4" />
              <span>RESOURCE MANAGEMENT</span>
            </div>
            <h1 className="font-serif text-3xl font-bold text-charcoal">
              Inventory & Expenses
            </h1>
            <p className="text-text-secondary text-sm mt-1">
              Track decoration inventory stock and per-event expense breakdowns.
            </p>
          </div>
        </div>

        {/* Tab Selector */}
        <div className="bg-white rounded-2xl p-2 shadow-soft border border-teal/10 flex gap-1">
          <button
            onClick={() => setActiveTab('inventory')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              activeTab === 'inventory'
                ? 'bg-teal text-white shadow-soft'
                : 'text-charcoal hover:bg-teal/10'
            }`}
          >
            <Package className="w-4 h-4 inline mr-2" />
            Inventory Stock
          </button>
          <button
            onClick={() => setActiveTab('expenses')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              activeTab === 'expenses'
                ? 'bg-teal text-white shadow-soft'
                : 'text-charcoal hover:bg-teal/10'
            }`}
          >
            <DollarSign className="w-4 h-4 inline mr-2" />
            Event Expenses
          </button>
        </div>

        {/* Inventory Tab */}
        {activeTab === 'inventory' && (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl p-4 shadow-soft border border-teal/10">
                <div className="flex items-center space-x-2 text-xs text-text-secondary mb-1">
                  <Package className="w-4 h-4" />
                  <span>Total Items</span>
                </div>
                <p className="font-serif text-2xl font-bold text-charcoal">{inventoryItems.length}</p>
              </div>
              <div className="bg-white rounded-2xl p-4 shadow-soft border border-teal/10">
                <div className="flex items-center space-x-2 text-xs text-text-secondary mb-1">
                  <TrendingUp className="w-4 h-4" />
                  <span>Total Available</span>
                </div>
                <p className="font-serif text-2xl font-bold text-teal">
                  {inventoryItems.reduce((sum, i) => sum + i.quantityAvailable, 0)}
                </p>
              </div>
              <div className="bg-white rounded-2xl p-4 shadow-soft border border-teal/10">
                <div className="flex items-center space-x-2 text-xs text-text-secondary mb-1">
                  <AlertCircle className="w-4 h-4" />
                  <span>Reserved</span>
                </div>
                <p className="font-serif text-2xl font-bold text-amber-700">
                  {inventoryItems.reduce((sum, i) => sum + i.quantityReserved, 0)}
                </p>
              </div>
            </div>

            {/* Search */}
            <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-soft border border-teal/10">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-charcoal/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search inventory items..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-teal/20 text-sm focus:outline-none focus:ring-2 focus:ring-teal bg-background/50"
                />
              </div>
            </div>

            {/* Inventory List */}
            {loading ? (
              <div className="bg-white rounded-2xl p-12 text-center shadow-soft border border-teal/10">
                <Loader className="w-8 h-8 text-teal animate-spin mx-auto mb-3" />
                <p className="text-charcoal/60 text-sm">Loading inventory...</p>
              </div>
            ) : filteredInventoryItems.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center shadow-soft border border-teal/10 space-y-3">
                <Package className="w-12 h-12 text-teal/30 mx-auto" />
                <h3 className="font-serif text-xl font-bold text-charcoal">No inventory items found</h3>
                <p className="text-sm text-text-secondary">
                  {searchQuery ? 'Try adjusting your search.' : 'Add your first decoration inventory item.'}
                </p>
                {!searchQuery && (
                  <button
                    onClick={() => handleOpenCreateModal('inventory')}
                    className="mt-4 inline-flex items-center px-5 py-2.5 rounded-xl bg-teal text-white font-semibold text-sm hover:bg-teal/90 transition-all shadow-soft"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Inventory Item
                  </button>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-soft border border-teal/10 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-100">
                    <thead className="bg-background">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">Item</th>
                        <th className="px-6 py-3 text-center text-xs font-semibold text-text-secondary uppercase tracking-wider">Available</th>
                        <th className="px-6 py-3 text-center text-xs font-semibold text-text-secondary uppercase tracking-wider">Reserved</th>
                        <th className="px-6 py-3 text-center text-xs font-semibold text-text-secondary uppercase tracking-wider">Total</th>
                        <th className="px-6 py-3 text-right text-xs font-semibold text-text-secondary uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100">
                      {filteredInventoryItems.map((item) => (
                        <tr key={item.id} className="hover:bg-background/50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <p className="font-medium text-charcoal">{item.name}</p>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-center">
                            <span className="font-semibold text-emerald-700">{item.quantityAvailable}</span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-center">
                            <span className="font-semibold text-amber-700">{item.quantityReserved}</span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-center">
                            <span className="font-semibold text-charcoal">{item.quantityAvailable + item.quantityReserved}</span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => handleOpenEditModal(item, 'inventory')}
                                className="p-2 rounded-lg text-text-secondary hover:text-teal hover:bg-teal/10 transition-colors"
                                title="Edit"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteItem(item.id, 'inventory')}
                                className="p-2 rounded-lg text-text-secondary hover:text-coral hover:bg-red-50 transition-colors"
                                title="Delete"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Expenses Tab */}
        {activeTab === 'expenses' && (
          <div className="space-y-6">
            {/* Search */}
            <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-soft border border-teal/10">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-charcoal/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search expenses by client, venue, description..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-teal/20 text-sm focus:outline-none focus:ring-2 focus:ring-teal bg-background/50"
                />
              </div>
            </div>

            {/* Expenses Lists */}
            {loading ? (
              <div className="bg-white rounded-2xl p-12 text-center shadow-soft border border-teal/10">
                <Loader className="w-8 h-8 text-teal animate-spin mx-auto mb-3" />
                <p className="text-charcoal/60 text-sm">Loading expenses...</p>
              </div>
            ) : filteredBookings.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center shadow-soft border border-teal/10 space-y-3">
                <Calculator className="w-12 h-12 text-teal/30 mx-auto" />
                <h3 className="font-serif text-xl font-bold text-charcoal">No expenses recorded</h3>
                <p className="text-sm text-text-secondary">
                  {searchQuery ? 'Try adjusting your search.' : 'Add expenses for approved events.'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredBookings.map((booking) => {
                  const totalExpenses = booking.expenses.reduce((sum, e) => sum + e.amount, 0)

                  return (
                    <div key={booking.id} className="bg-white rounded-2xl shadow-soft border border-teal/10 overflow-hidden">
                      {/* Booking Header - Clickable to Expand */}
                      <button
                        onClick={() => setExpandedBookingId(expandedBookingId === booking.id ? null : booking.id)}
                        className="w-full p-5 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-left transition-colors hover:bg-background/30"
                      >
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                              booking.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : 'bg-teal/15 text-teal'
                            }`}>
                              {booking.status}
                            </span>
                            <span className="font-semibold text-charcoal">
                              {booking.package?.name || 'Custom Package'}
                            </span>
                            <span className="text-xs text-text-secondary">
                              {booking.client.firstName} {booking.client.lastName}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-secondary">
                            <span className="flex items-center gap-1">
                              <Package className="w-3.5 h-3.5 text-teal" />
                              {new Date(booking.eventDate + 'T00:00:00').toLocaleDateString(undefined, {
                                weekday: 'short',
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                              })}
                            </span>
                            <span className="truncate max-w-[200px] flex items-center gap-1">
                              <Package className="w-3.5 h-3.5 text-teal" />
                              {booking.venue}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 shrink-0 w-full sm:w-auto">
                          <div className="text-right">
                            <p className="text-xs text-text-secondary">Event Total</p>
                            <p className="font-serif text-xl font-bold text-teal">
                              ₱{totalExpenses.toLocaleString()}
                            </p>
                            <p className="text-[11px] text-text-secondary">
                              {booking.expenses.length} expense{booking.expenses.length !== 1 ? 's' : ''}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                handleOpenCreateModal('expense', booking.id)
                              }}
                              className="px-3 py-1.5 rounded-lg bg-teal/10 text-teal hover:bg-teal hover:text-white text-xs font-semibold transition-all"
                            >
                              <Plus className="w-3.5 h-3.5 mr-1" />
                              Add Expense
                            </button>
                            <div className="w-6 h-6 flex items-center justify-center text-teal/60">
                              {expandedBookingId === booking.id ? (
                                <ChevronUp className="w-5 h-5" />
                              ) : (
                                <ChevronDown className="w-5 h-5" />
                              )}
                            </div>
                          </div>
                        </div>
                      </button>

                      {/* Expanded Expense List */}
                      {expandedBookingId === booking.id && (
                        <div className="border-t border-gray-100 bg-background/30 p-4 sm:p-6">
                          {booking.expenses.length === 0 ? (
                            <p className="text-center text-text-secondary py-4">No expenses recorded yet. Click &quot;Add Expense&quot; to start.</p>
                          ) : (
                            <div className="space-y-2">
                              {booking.expenses.map((expense) => (
                                <div
                                  key={expense.id}
                                  className="p-4 rounded-xl bg-white border border-gray-100 hover:border-teal/30 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                                >
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-charcoal">{expense.description}</p>
                                    <p className="text-[11px] text-text-secondary mt-0.5">
                                      Added: {new Date(expense.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-3 shrink-0">
                                    <span className="font-serif text-lg font-bold text-charcoal">
                                      ₱{expense.amount.toLocaleString()}
                                    </span>
                                    <button
                                      onClick={() => handleOpenEditModal(expense, 'expense')}
                                      className="p-2 rounded-lg text-text-secondary hover:text-teal hover:bg-teal/10 transition-colors"
                                      title="Edit"
                                    >
                                      <Edit2 className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteItem(expense.id, 'expense')}
                                      className="p-2 rounded-lg text-text-secondary hover:text-coral hover:bg-red-50 transition-colors"
                                      title="Delete"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </div>
                              ))}
                              <div className="pt-4 border-t border-gray-100 flex justify-end">
                                <div className="text-right">
                                  <p className="text-xs text-text-secondary">Total Event Expenses</p>
                                  <p className="font-serif text-2xl font-bold text-teal">
                                    ₱{totalExpenses.toLocaleString()}
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* Add Item Button (always visible when not loading) */}
        {!loading && (
          <div className="flex justify-center">
            <button
              onClick={() => handleOpenCreateModal(activeTab === 'inventory' ? 'inventory' : 'expense')}
              className="px-6 py-3 rounded-xl bg-teal text-white font-semibold text-sm hover:bg-teal/90 transition-all shadow-soft flex items-center space-x-2"
            >
              <Plus className="w-5 h-5" />
              <span>{activeTab === 'inventory' ? 'Add Inventory Item' : 'Add Expense'}</span>
            </button>
          </div>
        )}
      </main>

      <Dialog
        open={modalOpen}
        onClose={handleCloseModal}
        title={`${editingItem ? 'Edit' : 'Add'} ${itemType === 'inventory' ? 'Inventory Item' : 'Expense'}`}
      >
        <div className="space-y-4">
          {itemType === 'inventory' ? (
              <div className="space-y-4">
                <div>
                  <label htmlFor="inventory-item-name" className="block text-xs font-semibold text-charcoal mb-1">
                    Item Name *
                  </label>
                  <input
                    id="inventory-item-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Chair Covers, Table Runners, Floral Stands..."
                    className="w-full px-3 py-2 rounded-xl border border-teal/20 text-sm focus:outline-none focus:ring-2 focus:ring-teal"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="inventory-quantity-available" className="block text-xs font-semibold text-charcoal mb-1">
                      Quantity Available *
                    </label>
                    <input
                      id="inventory-quantity-available"
                      type="number"
                      value={quantityAvailable}
                      onChange={(e) => setQuantityAvailable(parseInt(e.target.value) || 0)}
                      min={0}
                      className="w-full px-3 py-2 rounded-xl border border-teal/20 text-sm focus:outline-none focus:ring-2 focus:ring-teal"
                    />
                  </div>
                  <div>
                    <label htmlFor="inventory-quantity-reserved" className="block text-xs font-semibold text-charcoal mb-1">
                      Quantity Reserved
                    </label>
                    <input
                      id="inventory-quantity-reserved"
                      type="number"
                      value={quantityReserved}
                      onChange={(e) => setQuantityReserved(parseInt(e.target.value) || 0)}
                      min={0}
                      className="w-full px-3 py-2 rounded-xl border border-teal/20 text-sm focus:outline-none focus:ring-2 focus:ring-teal"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label htmlFor="expense-event" className="block text-xs font-semibold text-charcoal mb-1">
                    Event *
                  </label>
                  <select
                    id="expense-event"
                    value={selectedBookingId || ''}
                    onChange={(e) => setSelectedBookingId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-teal/20 text-sm focus:outline-none focus:ring-2 focus:ring-teal bg-white"
                  >
                    <option value="">Select an event</option>
                    {bookings
                      .filter((b) => b.status === 'APPROVED' || b.status === 'COMPLETED')
                      .map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.package?.name || 'Custom'} - {b.client.lastName} ({new Date(b.eventDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })})
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="expense-description" className="block text-xs font-semibold text-charcoal mb-1">
                    Description *
                  </label>
                  <input
                    id="expense-description"
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="e.g. Fresh flowers, Rental chairs, Transportation..."
                    className="w-full px-3 py-2 rounded-xl border border-teal/20 text-sm focus:outline-none focus:ring-2 focus:ring-teal"
                  />
                </div>
                <div>
                  <label htmlFor="expense-amount" className="block text-xs font-semibold text-charcoal mb-1">
                    Amount (PHP) *
                  </label>
                  <input
                    id="expense-amount"
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                    min={0}
                    step={0.01}
                    className="w-full px-3 py-2 rounded-xl border border-teal/20 text-sm focus:outline-none focus:ring-2 focus:ring-teal"
                  />
                </div>
              </div>
            )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={handleCloseModal}
              className="min-h-11 rounded-xl border border-gray-200 px-4 py-2 text-xs font-semibold text-charcoal hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmitItem}
              disabled={submitting}
              className="min-h-11 rounded-xl bg-teal px-4 py-2 text-xs font-semibold text-white shadow-soft hover:bg-teal/90 disabled:opacity-50"
            >
              {submitting ? 'Saving...' : editingItem ? 'Update' : 'Add'}
            </button>
          </div>
        </div>
      </Dialog>

      <Footer />
    </div>
  )
}