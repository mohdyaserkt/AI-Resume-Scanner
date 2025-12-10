import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { 
  History, 
  Search, 
  Filter, 
  Download, 
  Eye, 
  Trash2,
  Calendar,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  MoreVertical
} from 'lucide-react'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table'
import { Badge } from '../components/ui/badge'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../components/ui/dropdown-menu'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { toast } from 'react-hot-toast'
import { resumeApi } from '../api/resumeApi'

const ScanHistory = () => {
  const [scans, setScans] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const itemsPerPage = 10

  useEffect(() => {
    fetchScans()
  }, [currentPage, filterStatus])

  const fetchScans = async () => {
    setLoading(true)
    try {
      const params = {
        page: currentPage,
        limit: itemsPerPage,
        ...(filterStatus !== 'all' && { status: filterStatus })
      }
      
      const response = await resumeApi.getScanHistory(params)
      setScans(response.data.data.scans || [])
      setTotalPages(response.data.data.pagination?.pages || 1)
    } catch (error) {
      console.error('Error fetching scans:', error)
      toast.error('Failed to load scan history')
      
       
      setScans(mockScans)
      setTotalPages(2)
    } finally {
      setLoading(false)
    }
  }

  const deleteScan = async (id) => {
    if (!window.confirm('Are you sure you want to delete this scan?')) return
    
    try {
      await resumeApi.deleteScan(id)
      toast.success('Scan deleted successfully')
      fetchScans()  
    } catch (error) {
      toast.error('Failed to delete scan')
    }
  }

  const filteredScans = scans.filter(scan => {
    const matchesSearch = scan.jobRole.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterStatus === 'all' || 
      (filterStatus === 'high' && scan.matchPercentage >= 80) ||
      (filterStatus === 'medium' && scan.matchPercentage >= 60 && scan.matchPercentage < 80) ||
      (filterStatus === 'low' && scan.matchPercentage < 60)
    
    return matchesSearch && matchesFilter
  })

  const getMatchBadgeVariant = (percentage) => {
    if (percentage >= 80) return 'default'
    if (percentage >= 60) return 'secondary'
    return 'destructive'
  }

  const getMatchLabel = (percentage) => {
    if (percentage >= 80) return 'Excellent'
    if (percentage >= 60) return 'Good'
    if (percentage >= 40) return 'Fair'
    return 'Needs Work'
  }

  return (
    <div className="space-y-6">
       
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center">
            <History className="h-8 w-8 mr-3" />
            Scan History
          </h1>
          <p className="text-muted-foreground">
            View and manage all your resume analyses
          </p>
        </div>
       
      </div>

       
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search by job role..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div className="flex gap-2">
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-[180px]">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Filter by score" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Scores</SelectItem>
                  <SelectItem value="high">High (80%+)</SelectItem>
                  <SelectItem value="medium">Medium (60-79%)</SelectItem>
                  <SelectItem value="low">Low (Below 60%)</SelectItem>
                </SelectContent>
              </Select>
              
              <Button variant="outline" onClick={fetchScans}>
                Refresh
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

     
       
      <Card>
        <CardHeader>
          <CardTitle>Recent Analyses</CardTitle>
          <CardDescription>
            All your resume scans in one place
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-16 bg-muted rounded-lg animate-pulse" />
              ))}
            </div>
          ) : filteredScans.length === 0 ? (
            <div className="text-center py-12">
              <History className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="text-lg font-medium mb-2">No scans found</h3>
              <p className="text-muted-foreground">
                {searchTerm ? 'Try a different search term' : 'Start by analyzing your first resume!'}
              </p>
              {!searchTerm && (
                <Button className="mt-4" asChild>
                  <Link to="/">Analyze Resume</Link>
                </Button>
              )}
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Job Role</TableHead>
                    <TableHead>Match Score</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredScans.map((scan) => (
                    <TableRow key={scan.id}>
                      <TableCell>
                        <div className="font-medium">{scan.jobRole}</div>
                        <div className="text-sm text-muted-foreground">
                          Scan #{scan.id}
                        </div>
                      </TableCell>
                      
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <div className="w-24">
                            <div className="h-2 bg-muted rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-primary transition-all duration-300"
                                style={{ width: `${scan.matchPercentage}%` }}
                              />
                            </div>
                          </div>
                          <Badge variant={getMatchBadgeVariant(scan.matchPercentage)}>
                            {scan.matchPercentage}%
                          </Badge>
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {getMatchLabel(scan.matchPercentage)}
                        </div>
                      </TableCell>
                      
                      <TableCell>
                        <div className="flex items-center">
                          <Calendar className="h-3 w-3 mr-2 text-muted-foreground" />
                          <span className="text-sm">{scan.formattedDate}</span>
                        </div>
                      </TableCell>
                      
                      <TableCell>
                        <Badge variant="outline" className="capitalize">
                          {scan.matchLevel?.toLowerCase() || 'completed'}
                        </Badge>
                      </TableCell>
                      
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                              <Link to={`/scan/${scan.id}`} className="cursor-pointer">
                                <Eye className="h-4 w-4 mr-2" />
                                View Details
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Download className="h-4 w-4 mr-2" />
                              Download Report
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => deleteScan(scan.id)}
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              
               
              <div className="flex items-center justify-between mt-6">
                <div className="text-sm text-muted-foreground">
                  Showing {filteredScans.length} of {scans.length} scans
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  
                  <div className="flex items-center space-x-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      const pageNum = i + 1
                      return (
                        <Button
                          key={pageNum}
                          variant={currentPage === pageNum ? "default" : "outline"}
                          size="sm"
                          onClick={() => setCurrentPage(pageNum)}
                          className="h-8 w-8 p-0"
                        >
                          {pageNum}
                        </Button>
                      )
                    })}
                    {totalPages > 5 && <span className="px-2">...</span>}
                  </div>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

 
const mockScans = [
  {
    id: 1,
    jobRole: 'Frontend Developer',
    matchPercentage: 85,
    formattedDate: 'Jan 15, 2024',
    matchLevel: 'Excellent'
  },
  {
    id: 2,
    jobRole: 'Full Stack Developer',
    matchPercentage: 72,
    formattedDate: 'Jan 14, 2024',
    matchLevel: 'Good'
  },
  {
    id: 3,
    jobRole: 'Backend Developer',
    matchPercentage: 65,
    formattedDate: 'Jan 13, 2024',
    matchLevel: 'Good'
  },
  {
    id: 4,
    jobRole: 'DevOps Engineer',
    matchPercentage: 45,
    formattedDate: 'Jan 12, 2024',
    matchLevel: 'Fair'
  },
  {
    id: 5,
    jobRole: 'Data Scientist',
    matchPercentage: 92,
    formattedDate: 'Jan 11, 2024',
    matchLevel: 'Excellent'
  },
]

export default ScanHistory