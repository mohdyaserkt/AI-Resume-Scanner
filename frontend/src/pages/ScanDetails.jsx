import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { 
  ArrowLeft, 
  Download, 
  Share2, 
  Printer, 
  FileText,
  Calendar,
  User,
  Briefcase,
  Award,
  TrendingUp,
  BarChart3,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs'
import { Progress } from '../components/ui/progress'
import { Separator } from '../components/ui/separator'
import { toast } from 'react-hot-toast'
import { resumeApi } from '../api/resumeApi'

const ScanDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [scan, setScan] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchScanDetails()
  }, [id])

  const fetchScanDetails = async () => {
    setLoading(true)
    try {
      const response = await resumeApi.getScanDetails(id)
      setScan(response.data.data)
    } catch (error) {
      console.error('Error fetching scan details:', error)
      toast.error('Failed to load scan details')
      navigate('/history')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto mb-4" />
          <p className="text-lg font-medium">Loading scan details...</p>
        </div>
      </div>
    )
  }

  if (!scan) {
    return (
      <div className="text-center py-12">
        <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
        <h3 className="text-lg font-medium mb-2">Scan not found</h3>
        <p className="text-muted-foreground mb-4">
          The scan you're looking for doesn't exist or has been deleted.
        </p>
        <Button onClick={() => navigate('/history')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to History
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
       
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => navigate('/history')}
            className="mb-2"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to History
          </Button>
          <h1 className="text-3xl font-bold tracking-tight">Scan Details</h1>
          <p className="text-muted-foreground">
            Analysis for {scan.jobRole} position
          </p>
        </div>
        
      </div>

       
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         
        <div className="lg:col-span-2 space-y-6">
           
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Match Analysis</span>
                <Badge variant="outline" className="text-lg">
                  {scan.matchPercentage}% Match
                </Badge>
              </CardTitle>
              <CardDescription>
                How your resume matches the {scan.jobRole} requirements
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Overall Match Score</span>
                  <span>{scan.matchPercentage}%</span>
                </div>
                <Progress value={scan.matchPercentage} className="h-3" />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>{getMatchLabel(scan.matchPercentage)}</span>
                  <span>{scan.matchLevel}</span>
                </div>
              </div>
              
              <Separator />
              
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 rounded-lg bg-green-50 dark:bg-green-950/20">
                  <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                    {scan.matchedSkills?.length || 0}
                  </div>
                  <div className="text-sm">Matched Skills</div>
                </div>
                <div className="text-center p-4 rounded-lg bg-red-50 dark:bg-red-950/20">
                  <div className="text-2xl font-bold text-red-600 dark:text-red-400">
                    {scan.missingSkills?.length || 0}
                  </div>
                  <div className="text-sm">Missing Skills</div>
                </div>
                <div className="text-center p-4 rounded-lg bg-blue-50 dark:bg-blue-950/20">
                  <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    {scan.extractedSkills?.length || 0}
                  </div>
                  <div className="text-sm">Total Skills</div>
                </div>
              </div>
            </CardContent>
          </Card>

           
          <Card>
            <CardHeader>
              <CardTitle>Skills Analysis</CardTitle>
              <CardDescription>
                Detailed breakdown of matched and missing skills
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="matched">
                <TabsList className="grid grid-cols-2">
                  <TabsTrigger value="matched" className="flex items-center">
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Matched Skills ({scan.matchedSkills?.length || 0})
                  </TabsTrigger>
                  <TabsTrigger value="missing" className="flex items-center">
                    <XCircle className="h-4 w-4 mr-2" />
                    Missing Skills ({scan.missingSkills?.length || 0})
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="matched" className="mt-6">
                  <div className="flex flex-wrap gap-2">
                    {scan.matchedSkills?.map((skill, index) => (
                      <Badge 
                        key={index} 
                        variant="secondary"
                        className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
                      >
                        <CheckCircle className="h-3 w-3 mr-1" />
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </TabsContent>
                
                <TabsContent value="missing" className="mt-6">
                  <div className="flex flex-wrap gap-2">
                    {scan.missingSkills?.map((skill, index) => (
                      <Badge 
                        key={index} 
                        variant="outline"
                        className="bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300"
                      >
                        <XCircle className="h-3 w-3 mr-1" />
                        {skill}
                      </Badge>
                    ))}
                  </div>
                  
                  {scan.missingSkills?.length > 0 && (
                    <div className="mt-6 p-4 rounded-lg bg-amber-50 dark:bg-amber-950/20">
                      <div className="flex items-start">
                        <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 mr-2 mt-0.5" />
                        <div>
                          <h4 className="font-medium text-amber-800 dark:text-amber-300">
                            Improvement Required
                          </h4>
                          <p className="text-sm text-amber-700 dark:text-amber-400 mt-1">
                            Focus on learning these missing skills to improve your match percentage.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

         
        <div className="space-y-6">
           
          <Card>
            <CardHeader>
              <CardTitle>Scan Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Briefcase className="h-4 w-4 mr-2 text-muted-foreground" />
                    <span className="text-sm">Job Role</span>
                  </div>
                  <span className="font-medium">{scan.jobRole}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
                    <span className="text-sm">Analysis Date</span>
                  </div>
                  <span className="font-medium">{scan.formattedDate}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <FileText className="h-4 w-4 mr-2 text-muted-foreground" />
                    <span className="text-sm">File Name</span>
                  </div>
                  <span className="font-medium">{scan.fileName}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <BarChart3 className="h-4 w-4 mr-2 text-muted-foreground" />
                    <span className="text-sm">Match Level</span>
                  </div>
                  <Badge variant="outline">{scan.matchLevel}</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

           
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="h-5 w-5 mr-2" />
                Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {scan.matchPercentage >= 80 ? (
                  <div className="p-3 rounded-lg bg-green-50 dark:bg-green-950/20">
                    <h4 className="font-medium text-green-800 dark:text-green-300">
                      Excellent Match!
                    </h4>
                    <p className="text-sm text-green-700 dark:text-green-400 mt-1">
                      Your resume is well-aligned with this role. Consider applying!
                    </p>
                  </div>
                ) : scan.matchPercentage >= 60 ? (
                  <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/20">
                    <h4 className="font-medium text-blue-800 dark:text-blue-300">
                      Good Match
                    </h4>
                    <p className="text-sm text-blue-700 dark:text-blue-400 mt-1">
                      Your resume has good alignment. Consider highlighting your matched skills.
                    </p>
                  </div>
                ) : (
                  <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/20">
                    <h4 className="font-medium text-amber-800 dark:text-amber-300">
                      Needs Improvement
                    </h4>
                    <p className="text-sm text-amber-700 dark:text-amber-400 mt-1">
                      Focus on developing missing skills before applying.
                    </p>
                  </div>
                )}
                
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary mt-1.5 mr-2 flex-shrink-0" />
                    <span>Update your resume with specific keywords</span>
                  </li>
                  <li className="flex items-start">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary mt-1.5 mr-2 flex-shrink-0" />
                    <span>Gain experience in missing areas</span>
                  </li>
                  <li className="flex items-start">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary mt-1.5 mr-2 flex-shrink-0" />
                    <span>Consider taking relevant courses</span>
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>

          
        </div>
      </div>
    </div>
  )
}

const getMatchLabel = (percentage) => {
  if (percentage >= 80) return 'Excellent'
  if (percentage >= 60) return 'Good'
  if (percentage >= 40) return 'Fair'
  return 'Needs Work'
}

export default ScanDetails