import React from 'react'
import { 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  TrendingUp,
  Brain,
  Target,
  Clock,
  Award,
  Download,
  Share2,
  Star
} from 'lucide-react'
import { 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts'
import { Button } from '../ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '../ui/card'
import { Progress } from '../ui/progress'
import { Badge } from '../ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs'
import { Separator } from '../ui/separator'

const AnalysisResults = ({ analysisData, isLoading }) => {
  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-8">
          <div className="flex flex-col items-center justify-center space-y-4">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            <p className="text-lg font-medium">AI is analyzing your resume...</p>
            <p className="text-sm text-muted-foreground">This may take a few moments</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!analysisData) {
    return null
  }

  const { 
    matchScore, 
    skills, 
    detailedAnalysis,
    suggestions,
    metadata 
  } = analysisData

   
  const skillCategoryData = skills.categories || []
  const matchData = [
    { name: 'Matched', value: matchScore.matchedCount, color: '#10b981' },
    { name: 'Missing', value: matchScore.missingCount, color: '#ef4444' },
    { name: 'Extra', value: skills.extra?.length || 0, color: '#3b82f6' },
  ]

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8']

  return (
    <div className="space-y-6">
       
      <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl flex items-center">
                <Target className="h-6 w-6 mr-2" />
                Analysis Results
              </CardTitle>
              <CardDescription>
                AI-powered resume analysis complete
              </CardDescription>
            </div>
            <Badge variant="outline" className="text-lg py-1 px-3">
              {matchScore.level}
            </Badge>
          </div>
        </CardHeader>
        
        <CardContent>
          <div className="space-y-6">
             
            <div className="text-center">
              <div className="inline-flex items-center justify-center relative">
                <div className="relative">
                  <div className="h-48 w-48 rounded-full border-8 border-muted" />
                  <div 
                    className="absolute top-0 left-0 h-48 w-48 rounded-full border-8 border-primary border-t-transparent border-r-transparent"
                    style={{ 
                      transform: `rotate(${matchScore.percentage * 3.6}deg)`,
                      transition: 'transform 1s ease-out'
                    }}
                  />
                  <div className="absolute top-0 left-0 h-48 w-48 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-5xl font-bold">{matchScore.percentage}%</div>
                      <div className="text-sm text-muted-foreground mt-1">Match Score</div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="mt-6 grid grid-cols-3 gap-4 max-w-md mx-auto">
                <div className="text-center p-3 rounded-lg bg-green-50 dark:bg-green-950/20">
                  <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                    {matchScore.matchedCount}
                  </div>
                  <div className="text-sm text-muted-foreground">Matched</div>
                </div>
                <div className="text-center p-3 rounded-lg bg-red-50 dark:bg-red-950/20">
                  <div className="text-2xl font-bold text-red-600 dark:text-red-400">
                    {matchScore.missingCount}
                  </div>
                  <div className="text-sm text-muted-foreground">Missing</div>
                </div>
                <div className="text-center p-3 rounded-lg bg-blue-50 dark:bg-blue-950/20">
                  <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    {skills.extra?.length || 0}
                  </div>
                  <div className="text-sm text-muted-foreground">Extra</div>
                </div>
              </div>
            </div>

             
            <div>
              <h3 className="font-semibold mb-3 flex items-center">
                <Brain className="h-4 w-4 mr-2" />
                Skills Analysis
              </h3>
              <Tabs defaultValue="matched">
                <TabsList className="grid grid-cols-3">
                  <TabsTrigger value="matched" className="flex items-center">
                    <CheckCircle className="h-3 w-3 mr-2" />
                    Matched ({matchScore.matchedCount})
                  </TabsTrigger>
                  <TabsTrigger value="missing" className="flex items-center">
                    <XCircle className="h-3 w-3 mr-2" />
                    Missing ({matchScore.missingCount})
                  </TabsTrigger>
                  <TabsTrigger value="categories" className="flex items-center">
                    <TrendingUp className="h-3 w-3 mr-2" />
                    Categories
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="matched" className="mt-4">
                  <div className="flex flex-wrap gap-2">
                    {skills.matched.map((skill, index) => (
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
                
                <TabsContent value="missing" className="mt-4">
                  <div className="flex flex-wrap gap-2">
                    {skills.missing.map((skill, index) => (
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
                </TabsContent>
                
                <TabsContent value="categories" className="mt-4">
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={skillCategoryData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ category, percentage }) => `${category}: ${percentage.toFixed(1)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="count"
                        >
                          {skillCategoryData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </CardContent>
      </Card>

       
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Award className="h-5 w-5 mr-2" />
              Professional Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Experience Level</span>
                <Badge variant="outline">
                  {detailedAnalysis.experience?.totalYears || 0} years
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Highest Role</span>
                <span className="text-sm">{detailedAnalysis.experience?.highestRole || 'Not specified'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Education</span>
                <span className="text-sm">{detailedAnalysis.education?.highestDegree || 'Not specified'}</span>
              </div>
            </div>
            
            <Separator />
            
            <div>
              <h4 className="font-medium mb-2">Summary</h4>
              <p className="text-sm text-muted-foreground">
                {detailedAnalysis.summary || 'Professional summary not available.'}
              </p>
            </div>
          </CardContent>
        </Card>

         
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <AlertCircle className="h-5 w-5 mr-2" />
              Improvement Suggestions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {suggestions?.skillSuggestions?.slice(0, 3).map((suggestion, index) => (
                <div key={index} className="p-3 rounded-lg border">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">{suggestion.skill}</span>
                     
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {suggestion.learningPath}
                  </p>
                </div>
              ))}
              
              {(!suggestions?.skillSuggestions || suggestions.skillSuggestions.length === 0) && (
                <div className="text-center py-8 text-muted-foreground">
                  <Star className="h-12 w-12 mx-auto mb-2 opacity-20" />
                  <p>No specific suggestions available</p>
                </div>
              )}
            </div>
          </CardContent>
          <CardFooter>
           
          </CardFooter>
        </Card>
      </div>

      
    </div>
  )
}

export default AnalysisResults