import React, { useState, useCallback } from 'react'
import { Upload, FileText, X, Check, AlertCircle } from 'lucide-react'
import { useDropzone } from 'react-dropzone'
import { Button } from '../ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card'
import { Progress } from '../ui/progress'
import { Alert, AlertDescription } from '../ui/alert'
import { Badge } from '../ui/badge'
import { toast } from 'react-hot-toast'

const ResumeUploadCard = ({ onUploadSuccess, onAnalysisComplete }) => {
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [error, setError] = useState('')

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    setError('')
    
    if (rejectedFiles.length > 0) {
      setError('Only PDF files are allowed (max 5MB)')
      return
    }
    
    const selectedFile = acceptedFiles[0]
    if (selectedFile) {
      setFile(selectedFile)
      toast.success('File selected successfully')
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf']
    },
    maxSize: 5 * 1024 * 1024,  
    multiple: false
  })

  const handleUpload = async () => {
    if (!file) {
      toast.error('Please select a file first')
      return
    }

    setUploading(true)
    setUploadProgress(0)

    try {
      const formData = new FormData()
      formData.append('resume', file)

      // Simulate progress (in real app, use axios upload progress)
      const interval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(interval)
            return 90
          }
          return prev + 10
        })
      }, 100)

       
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/resume/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      })

      clearInterval(interval)
      setUploadProgress(100)

      if (!response.ok) throw new Error('Upload failed')

      const data = await response.json()
      
      toast.success('Resume uploaded successfully')
      onUploadSuccess?.(data.data)
      
       
      setTimeout(() => {
        setFile(null)
        setUploadProgress(0)
      }, 1000)

    } catch (error) {
      console.error('Upload error:', error)
      setError(error.message || 'Upload failed. Please try again.')
      toast.error('Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const removeFile = () => {
    setFile(null)
    setError('')
  }

  return (
    <Card className="border-2">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Upload className="h-6 w-6" />
          <span>Upload Resume</span>
        </CardTitle>
        <CardDescription>
          Upload your resume in PDF format for AI analysis
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-6">
         
        <div
          {...getRootProps()}
          className={`
            border-2 border-dashed rounded-xl p-8 text-center cursor-pointer
            transition-all duration-200
            ${isDragActive 
              ? 'border-primary bg-primary/5' 
              : 'border-muted-foreground/25 hover:border-primary/50 hover:bg-accent/50'
            }
            ${file ? 'bg-green-50 dark:bg-green-950/20 border-green-500' : ''}
          `}
        >
          <input {...getInputProps()} />
          
          {file ? (
            <div className="space-y-4">
              <div className="inline-flex items-center justify-center p-3 rounded-full bg-green-100 dark:bg-green-900">
                <Check className="h-8 w-8 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="font-medium text-lg">{file.name}</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {(file.size / 1024 / 1024).toFixed(2)} MB • PDF
                </p>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={(e) => {
                  e.stopPropagation()
                  removeFile()
                }}
                className="mt-2"
              >
                <X className="h-4 w-4 mr-2" />
                Remove File
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="inline-flex items-center justify-center p-3 rounded-full bg-primary/10">
                <FileText className="h-8 w-8 text-primary" />
              </div>
              <div>
                <p className="font-medium">
                  {isDragActive ? 'Drop your PDF here' : 'Drag & drop your resume'}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  or click to browse (PDF only, max 5MB)
                </p>
              </div>
              <Button variant="outline" className="mt-2">
                Browse Files
              </Button>
            </div>
          )}
        </div>

         
        {uploading && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Uploading...</span>
              <span>{uploadProgress}%</span>
            </div>
            <Progress value={uploadProgress} className="h-2" />
          </div>
        )}

         
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

         
        <div className="bg-muted/30 rounded-lg p-4">
          <h4 className="font-medium mb-2">Requirements:</h4>
          <ul className="text-sm space-y-1">
            <li className="flex items-center">
              <Check className="h-3 w-3 mr-2 text-green-500" />
              PDF format only
            </li>
            <li className="flex items-center">
              <Check className="h-3 w-3 mr-2 text-green-500" />
              Maximum file size: 5MB
            </li>
            <li className="flex items-center">
              <Check className="h-3 w-3 mr-2 text-green-500" />
              Clear, readable text (for best results)
            </li>
            <li className="flex items-center">
              <Check className="h-3 w-3 mr-2 text-green-500" />
              AI will extract skills and experience
            </li>
          </ul>
        </div>

         
        <Button
          onClick={handleUpload}
          disabled={!file || uploading}
          className="w-full py-6 text-lg"
          size="lg"
        >
          {uploading ? (
            <>
              <div className="h-4 w-4 mr-2 animate-spin rounded-full border-2 border-current border-t-transparent" />
              Uploading...
            </>
          ) : (
            <>
              <Upload className="h-5 w-5 mr-2" />
              Upload & Analyze Resume
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  )
}

export default ResumeUploadCard