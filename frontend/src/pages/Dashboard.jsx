import React, { useState } from 'react'
import { FileText, Sparkles, Target, TrendingUp } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs'
import { toast } from 'react-hot-toast'

 
import ResumeUploadCard from '../components/resume/ResumeUploadCard'
import JobRoleSelector from '../components/resume/JobRoleSelector'
import AnalysisResults from '../components/resume/AnalysisResults'
import { resumeApi } from '../api/resumeApi'

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('upload')
  const [uploadedData, setUploadedData] = useState(null)
  const [selectedRole, setSelectedRole] = useState(null)
  const [analysisData, setAnalysisData] = useState(null)
  const [analyzing, setAnalyzing] = useState(false)


  const handleUploadSuccess = (data) => {
    setUploadedData(data)
    setActiveTab('analyze')
    toast.success('Resume uploaded successfully!')
  }

  const handleAnalyze = async () => {
    if (!uploadedData || !selectedRole) {
      toast.error('Please upload a resume and select a job role')
      return
    }

    setAnalyzing(true)
    
    try {
      const response = await resumeApi.analyzeResume({
        extractedText: uploadedData.extractedText,
        jobRole: selectedRole
      })

      setAnalysisData(response.data.data.analysis)
      toast.success('Analysis complete!')
      
     setActiveTab('results')
    } catch (error) {
      console.error('Analysis error:', error)
      toast.error(error.response?.data?.message || 'Analysis failed')
    } finally {
      setAnalyzing(false)
    }
  }

 

  return (
    <div className="space-y-6">
       
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Resume Analysis Dashboard</h1>
          <p className="text-muted-foreground">
            Upload your resume and get AI-powered insights for your dream job
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button>
            <Sparkles className="h-4 w-4 mr-2" />
            New Analysis
          </Button>
        </div>
      </div>

    
       
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="upload">1. Upload Resume</TabsTrigger>
          <TabsTrigger value="analyze" disabled={!uploadedData}>
            2. Select Job Role
          </TabsTrigger>
          <TabsTrigger value="results" disabled={!analysisData}>
            3. View Results
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="upload" className="space-y-6">
          <ResumeUploadCard onUploadSuccess={handleUploadSuccess} />
        </TabsContent>
        
        <TabsContent value="analyze" className="space-y-6">
          <JobRoleSelector 
            selectedRole={selectedRole}
            onSelectRole={setSelectedRole}
            isLoading={analyzing}
          />
          
          {uploadedData && (
            <Card>
              <CardHeader>
                <CardTitle>Resume Preview</CardTitle>
                <CardDescription>
                  Extracted text from your resume
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-muted rounded-lg p-4 max-h-60 overflow-y-auto">
                  <pre className="text-sm whitespace-pre-wrap">
                    {uploadedData.textPreview}
                  </pre>
                </div>
                <div className="mt-4 text-sm text-muted-foreground">
                  <p>Word Count: {uploadedData.wordCount} • Characters: {uploadedData.characterCount}</p>
                </div>
              </CardContent>
              <CardFooter>
                <Button 
                  onClick={handleAnalyze} 
                  disabled={!selectedRole || analyzing}
                  className="w-full py-6"
                  size="lg"
                >
                  {analyzing ? (
                    <>
                      <div className="h-4 w-4 mr-2 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      Analyzing with AI...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-5 w-5 mr-2" />
                      Start AI Analysis
                    </>
                  )}
                </Button>
              </CardFooter>
            </Card>
          )}
        </TabsContent>
        
        <TabsContent value="results">
          <AnalysisResults 
            analysisData={analysisData}
            isLoading={analyzing}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default Dashboard