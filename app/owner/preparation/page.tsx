'use client'

import React, { useEffect, useState } from 'react'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { useFeedback } from '@/components/FeedbackProvider'
import { Dialog } from '@/components/Dialog'
import {
  ClipboardList,
  CheckCircle2,
  Plus,
  Edit2,
  Trash2,
  Calendar,
  User,
  Loader,
  Save,
  Shield,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Filter,
  Search,
} from 'lucide-react'

interface PreparationTask {
  id: string
  bookingId: string
  task: string
  assignedPerson: string | null
  dueDate: string | null
  isDone: boolean
  createdAt: string
  booking?: {
    id: string
    eventDate: string
    venue: string
    status: string
    client: {
      firstName: string
      lastName: string
      phone: string
    }
    package?: { name: string } | null
  }
}

interface BookingWithTasks {
  id: string
  eventDate: string
  venue: string
  status: string
  client: {
    firstName: string
    lastName: string
    phone: string
  }
  package?: { name: string } | null
  preparationTasks: PreparationTask[]
}

export default function OwnerPreparationPage() {
  const { toast, confirm: askConfirmation } = useFeedback()
  const [bookings, setBookings] = useState<BookingWithTasks[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'done'>('all')
  const [expandedBookingId, setExpandedBookingId] = useState<string | null>(null)

  // Modal state
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<PreparationTask | null>(null)
  const [taskText, setTaskText] = useState('')
  const [assignedPerson, setAssignedPerson] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchPreparationData()
  }, [])

  const fetchPreparationData = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/owner/preparation')
      const data = await res.json()
      if (res.ok) {
        setBookings(data.bookings || [])
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenCreateModal = (bookingId: string) => {
    setSelectedBookingId(bookingId)
    setEditingTask(null)
    setTaskText('')
    setAssignedPerson('')
    setDueDate('')
    setModalOpen(true)
  }

  const handleOpenEditModal = (task: PreparationTask) => {
    setEditingTask(task)
    setTaskText(task.task)
    setAssignedPerson(task.assignedPerson || '')
    setDueDate(task.dueDate || '')
    setModalOpen(true)
  }

  const handleCloseModal = () => {
    setModalOpen(false)
    setEditingTask(null)
    setSelectedBookingId(null)
    setTaskText('')
    setAssignedPerson('')
    setDueDate('')
  }

  const handleSubmitTask = async () => {
    if (!taskText.trim()) {
      toast('Task description is required.', 'error')
      return
    }

    setSubmitting(true)
    try {
      if (editingTask) {
        // Update existing task
        const res = await fetch('/api/owner/preparation', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            taskId: editingTask.id,
            task: taskText,
            assignedPerson: assignedPerson || null,
            dueDate: dueDate || null,
          }),
        })
        if (!res.ok) throw new Error('Failed to update task.')
      } else if (selectedBookingId) {
        // Create new task
        const res = await fetch('/api/owner/preparation', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            bookingId: selectedBookingId,
            task: taskText,
            assignedPerson: assignedPerson || null,
            dueDate: dueDate || null,
          }),
        })
        if (!res.ok) throw new Error('Failed to create task.')
      }

      handleCloseModal()
      toast(editingTask ? 'Task updated.' : 'Task added.')
      fetchPreparationData()
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Error saving task.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleToggleDone = async (task: PreparationTask) => {
    try {
      await fetch('/api/owner/preparation', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId: task.id, isDone: !task.isDone }),
      })
      fetchPreparationData()
    } catch {
      toast('Error updating task.', 'error')
    }
  }

  const handleDeleteTask = async (taskId: string) => {
    if (!(await askConfirmation({
      title: 'Delete this preparation task?',
      description: 'This removes it from the event checklist. This action cannot be undone.',
      confirmLabel: 'Delete',
      destructive: true,
    }))) return
    try {
      const res = await fetch(`/api/owner/preparation?taskId=${taskId}`, {
        method: 'DELETE',
      })
      if (!res.ok) throw new Error('Failed to delete task.')
      toast('Preparation task deleted.')
      fetchPreparationData()
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Error deleting task.', 'error')
    }
  }

  const filteredBookings = bookings
    .filter((b) => {
      const searchLower = searchQuery.toLowerCase()
      return (
        !searchQuery ||
        b.client.firstName.toLowerCase().includes(searchLower) ||
        b.client.lastName.toLowerCase().includes(searchLower) ||
        b.venue.toLowerCase().includes(searchLower) ||
        (b.package?.name && b.package.name.toLowerCase().includes(searchLower)) ||
        b.preparationTasks.some((t) => t.task.toLowerCase().includes(searchLower))
      )
    })
    .map((b) => ({
      ...b,
      preparationTasks: b.preparationTasks.filter((t) => {
        if (statusFilter === 'pending') return !t.isDone
        if (statusFilter === 'done') return t.isDone
        return true
      }),
    }))
    .filter((b) => b.preparationTasks.length > 0 || statusFilter === 'all')

  const getUpcomingBookings = () => {
    const today = new Date().toISOString().split('T')[0]
    return bookings.filter(
      (b) => b.status === 'APPROVED' && b.eventDate >= today && b.preparationTasks.length === 0
    )
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex-1 w-full space-y-6">
        {/* Header */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-soft border border-teal/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-semibold text-teal mb-1">
              <Shield className="w-4 h-4" />
              <span>EVENT COORDINATION</span>
            </div>
            <h1 className="font-serif text-3xl font-bold text-charcoal">
              Preparation Checklists
            </h1>
            <p className="text-text-secondary text-sm mt-1">
              Manage task lists for each approved event. Track progress and assignments.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-xl bg-teal/10 text-teal text-xs font-semibold border border-teal/20">
              {bookings.reduce((sum, b) => sum + b.preparationTasks.length, 0)} Total Tasks
            </span>
          </div>
        </div>

        {/* Upcoming Events Without Checklists */}
        {getUpcomingBookings().length > 0 && (
          <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-soft border border-amber-200 bg-amber-50 space-y-3">
            <div className="flex items-center space-x-2 text-xs font-semibold text-amber-800">
              <AlertCircle className="w-4 h-4" />
              <span>Events Needing Checklists</span>
            </div>
            <p className="text-xs text-amber-700">
              The following approved events don&apos;t have preparation checklists yet:
            </p>
            <div className="flex flex-wrap gap-2">
              {getUpcomingBookings().map((b) => (
                <button
                  key={b.id}
                  onClick={() => handleOpenCreateModal(b.id)}
                  className="px-3 py-1.5 rounded-lg bg-white border border-amber-200 text-amber-800 text-xs font-semibold hover:bg-amber-50 transition-colors"
                >
                  {b.package?.name || 'Custom'} - {b.client.lastName} ({new Date(b.eventDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })})
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Search & Filters */}
        <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-soft border border-teal/10">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-charcoal/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by client, venue, package, or task..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-teal/20 text-sm focus:outline-none focus:ring-2 focus:ring-teal bg-background/50"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-ink-secondary" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | 'pending' | 'done')}
                className="px-3 py-2 rounded-xl border border-teal/20 text-sm focus:outline-none focus:ring-2 focus:ring-teal bg-white"
              >
                <option value="all">All Tasks</option>
                <option value="pending">Pending Only</option>
                <option value="done">Completed Only</option>
              </select>
            </div>
          </div>
        </div>

        {/* Preparation Lists */}
        {loading ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-soft border border-teal/10">
            <Loader className="w-8 h-8 text-teal animate-spin mx-auto mb-3" />
            <p className="text-charcoal/60 text-sm">Loading preparation data...</p>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-soft border border-teal/10 space-y-3">
            <ClipboardList className="w-12 h-12 text-teal/30 mx-auto" />
            <h3 className="font-serif text-xl font-bold text-charcoal">No preparation tasks found</h3>
            <p className="text-sm text-text-secondary">
              {searchQuery || statusFilter !== 'all'
                ? 'Try adjusting your search or filters.'
                : 'Create checklists for approved events to start tracking preparations.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((booking) => {
              const pendingCount = booking.preparationTasks.filter((t) => !t.isDone).length
              const doneCount = booking.preparationTasks.filter((t) => t.isDone).length
              const totalCount = booking.preparationTasks.length
              const progress = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0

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
                          <Calendar className="w-3.5 h-3.5 text-teal" />
                          {new Date(booking.eventDate + 'T00:00:00').toLocaleDateString(undefined, {
                            weekday: 'short',
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                        <span className="truncate max-w-[200px] flex items-center gap-1">
                          <User className="w-3.5 h-3.5 text-teal" />
                          {booking.venue}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0 w-full sm:w-auto">
                      <div className="hidden sm:block w-48">
                        <div className="flex justify-between text-xs text-text-secondary mb-1">
                          <span>Progress</span>
                          <span>{doneCount}/{totalCount} ({progress}%)</span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-teal transition-all duration-300"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleOpenCreateModal(booking.id)
                          }}
                          className="px-3 py-1.5 rounded-lg bg-teal/10 text-teal hover:bg-teal hover:text-white text-xs font-semibold transition-all"
                        >
                          <Plus className="w-3.5 h-3.5 mr-1" />
                          Add Task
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

                  {/* Expanded Task List */}
                  {expandedBookingId === booking.id && (
                    <div className="border-t border-gray-100 bg-background/30 p-4 sm:p-6">
                      {booking.preparationTasks.length === 0 ? (
                        <p className="text-center text-text-secondary py-4">No tasks added yet. Click &quot;Add Task&quot; to start.</p>
                      ) : (
                        <div className="space-y-2">
                          {booking.preparationTasks
                            .sort((a, b) => (a.isDone === b.isDone ? 0 : a.isDone ? 1 : -1))
                            .map((task) => (
                              <div
                                key={task.id}
                                className={`p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all ${
                                  task.isDone
                                    ? 'bg-emerald-50 border border-emerald-200'
                                    : 'bg-white border border-gray-100 hover:border-teal/30'
                                }`}
                              >
                                <div className="flex items-start gap-3 flex-1 min-w-0">
                                  <button
                                    onClick={() => handleToggleDone(task)}
                                    className={`mt-0.5 shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                                      task.isDone
                                        ? 'bg-emerald-600 border-emerald-600 text-white'
                                        : 'border-gray-300 text-transparent hover:border-teal'
                                    }`}
                                  >
                                    {task.isDone && <CheckCircle2 className="w-3.5 h-3.5" />}
                                  </button>
                                  <div className="flex-1 min-w-0">
                                    <p className={`text-sm font-medium ${task.isDone ? 'line-through text-text-secondary' : 'text-charcoal'}`}>
                                      {task.task}
                                    </p>
                                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-[11px] text-text-secondary">
                                      {task.assignedPerson && (
                                        <span className="flex items-center gap-1">
                                          <User className="w-3 h-3" />
                                          {task.assignedPerson}
                                        </span>
                                      )}
                                      {task.dueDate && (
                                        <span className="flex items-center gap-1">
                                          <Calendar className="w-3 h-3" />
                                          Due: {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                        </span>
                                      )}
                                      <span className="flex items-center gap-1">
                                        <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: task.isDone ? '#10B981' : '#F59E0B' }} />
                                        {task.isDone ? 'Done' : 'Pending'}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <button
                                    onClick={() => handleOpenEditModal(task)}
                                    className="p-2 rounded-lg text-text-secondary hover:text-teal hover:bg-teal/10 transition-colors"
                                    title="Edit Task"
                                  >
                                    <Edit2 className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteTask(task.id)}
                                    className="p-2 rounded-lg text-text-secondary hover:text-coral hover:bg-red-50 transition-colors"
                                    title="Delete Task"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </main>

      <Dialog
        open={modalOpen}
        onClose={handleCloseModal}
        title={editingTask ? 'Edit Preparation Task' : 'Add Preparation Task'}
      >
        <div className="space-y-4">
              <div>
                <label htmlFor="preparation-task" className="block text-xs font-semibold text-charcoal mb-1">
                  Task Description *
                </label>
                <textarea
                  id="preparation-task"
                  value={taskText}
                  onChange={(e) => setTaskText(e.target.value)}
                  placeholder="e.g. Confirm flower delivery with vendor, Finalize seating chart, Prepare welcome signage..."
                  rows={3}
                  className="w-full p-3 rounded-xl border border-teal/20 text-xs focus:outline-none focus:ring-2 focus:ring-teal"
                />
              </div>

              <div>
                <label htmlFor="preparation-assigned-person" className="block text-xs font-semibold text-charcoal mb-1">
                  Assigned Person
                </label>
                <input
                  id="preparation-assigned-person"
                  type="text"
                  value={assignedPerson}
                  onChange={(e) => setAssignedPerson(e.target.value)}
                  placeholder="e.g. Mr. E, Assistant Name, Vendor Contact"
                  className="w-full px-3 py-2 rounded-xl border border-teal/20 text-xs focus:outline-none focus:ring-2 focus:ring-teal"
                />
              </div>

              <div>
                <label htmlFor="preparation-due-date" className="block text-xs font-semibold text-charcoal mb-1">
                  Due Date
                </label>
                <input
                  id="preparation-due-date"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-teal/20 text-xs focus:outline-none focus:ring-2 focus:ring-teal"
                />
              </div>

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
              onClick={handleSubmitTask}
              disabled={submitting || !taskText.trim()}
              className="min-h-11 rounded-xl bg-teal px-4 py-2 text-xs font-semibold text-white shadow-soft hover:bg-teal/90 disabled:opacity-50"
            >
              {submitting ? 'Saving...' : editingTask ? 'Update Task' : 'Add Task'}
            </button>
          </div>
        </div>
      </Dialog>

      <Footer />
    </div>
  )
}