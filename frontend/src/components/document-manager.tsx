"use client"

import * as React from "react"
import { Plus, Trash2, Upload, FileText, Search, Filter } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { ScrollArea } from "@/components/ui/scroll-area"
import { searchApi } from "@/lib/api"

interface Document {
  id: string
  title: string
  content: string
  metadata?: Record<string, any>
}

export function DocumentManager() {
  const [documents, setDocuments] = React.useState<Document[]>([])
  const [loading, setLoading] = React.useState(false)
  const [showAddDialog, setShowAddDialog] = React.useState(false)
  const [newDoc, setNewDoc] = React.useState({ title: "", content: "", metadata: "" })
  const [searchTerm, setSearchTerm] = React.useState("")

  const filteredDocs = documents.filter(doc =>
    doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doc.content.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleAddDocument = async () => {
    if (!newDoc.title || !newDoc.content) return

    setLoading(true)
    try {
      const metadata = newDoc.metadata ? JSON.parse(newDoc.metadata) : {}
      await searchApi.addDocument({
        id: `doc_${Date.now()}`,
        title: newDoc.title,
        content: newDoc.content,
        metadata,
      })
      
      // Add to local state
      setDocuments([...documents, {
        id: `doc_${Date.now()}`,
        title: newDoc.title,
        content: newDoc.content,
        metadata,
      }])
      
      setNewDoc({ title: "", content: "", metadata: "" })
      setShowAddDialog(false)
    } catch (error) {
      console.error('Error adding document:', error)
      alert('Failed to add document')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteDocument = async (docId: string) => {
    if (!confirm('Are you sure you want to delete this document?')) return

    setLoading(true)
    try {
      await searchApi.deleteDocument(docId)
      setDocuments(documents.filter(doc => doc.id !== docId))
    } catch (error) {
      console.error('Error deleting document:', error)
      alert('Failed to delete document')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Document Manager</h2>
          <p className="text-muted-foreground">
            Manage and index documents for neural search
          </p>
        </div>
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Document
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Document</DialogTitle>
              <DialogDescription>
                Add a new document to the neural search index
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  placeholder="Document title"
                  value={newDoc.title}
                  onChange={(e) => setNewDoc({ ...newDoc, title: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="content">Content</Label>
                <Textarea
                  id="content"
                  placeholder="Document content..."
                  value={newDoc.content}
                  onChange={(e) => setNewDoc({ ...newDoc, content: e.target.value })}
                  rows={6}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="metadata">Metadata (JSON)</Label>
                <Textarea
                  id="metadata"
                  placeholder='{"category": "Research", "tags": ["AI", "ML"]}'
                  value={newDoc.metadata}
                  onChange={(e) => setNewDoc({ ...newDoc, metadata: e.target.value })}
                  rows={3}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAddDocument} disabled={loading}>
                  {loading ? 'Adding...' : 'Add Document'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search documents..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Badge variant="secondary">
          {filteredDocs.length} documents
        </Badge>
      </div>

      <ScrollArea className="h-[calc(100vh-280px)] pr-4">
        <div className="space-y-4">
          {filteredDocs.length === 0 ? (
            <Card className="border-dashed">
              <CardHeader>
                <CardTitle>No Documents</CardTitle>
                <CardDescription>
                  {searchTerm ? 'No documents match your search' : 'Add your first document to get started'}
                </CardDescription>
              </CardHeader>
            </Card>
          ) : (
            filteredDocs.map((doc) => (
              <Card key={doc.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <CardTitle className="text-base">{doc.title}</CardTitle>
                      </div>
                      <CardDescription className="text-xs">
                        ID: {doc.id}
                      </CardDescription>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => handleDeleteDocument(doc.id)}
                      disabled={loading}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm line-clamp-3">{doc.content}</p>
                  {doc.metadata && Object.keys(doc.metadata).length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(doc.metadata).map(([key, value]) => (
                        <Badge key={key} variant="outline" className="text-xs">
                          {key}: {String(value)}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
