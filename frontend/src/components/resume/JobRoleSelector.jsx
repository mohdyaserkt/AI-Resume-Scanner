import React, { useState, useEffect } from 'react'
import { Briefcase, Check, Sparkles, TrendingUp } from 'lucide-react'
import { Button } from '../ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card'
import { Badge } from '../ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs'
import { toast } from 'react-hot-toast'

const JobRoleSelector = ({ selectedRole, onSelectRole, isLoading = false }) => {
  const [jobRoles, setJobRoles] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchJobRoles()
  }, [])

  const fetchJobRoles = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/resume/job-roles`)
      const data = await response.json()
      
      if (data.success) {
        setJobRoles(data.data.roles || [])
      }
    } catch (error) {
      console.error('Error fetching job roles:', error)
      toast.error('Failed to load job roles')
      
       
      setJobRoles([
        { id: 'frontend-developer', name: 'Frontend Developer', description: 'Build user interfaces', skillCount: 15 },
        { id: 'backend-developer', name: 'Backend Developer', description: 'Develop server-side logic', skillCount: 14 },
        { id: 'fullstack-developer', name: 'Full Stack Developer', description: 'Full stack development', skillCount: 16 },
        { id: 'data-scientist', name: 'Data Scientist', description: 'Data analysis & ML', skillCount: 12 },
        { id: 'devops-engineer', name: 'DevOps Engineer', description: 'Infrastructure & deployment', skillCount: 13 },
      ])
    } finally {
      setLoading(false)
    }
  }

  const categories = [
    { id: 'all', label: 'All Roles' },
    { id: 'development', label: 'Development' },
    { id: 'data', label: 'Data & Analytics' },
    { id: 'devops', label: 'DevOps & Cloud' },
  ]

  const getRoleCategory = (roleId) => {
    if (roleId.includes('frontend') || roleId.includes('backend') || roleId.includes('fullstack')) {
      return 'development'
    } else if (roleId.includes('data') || roleId.includes('analyst')) {
      return 'data'
    } else if (roleId.includes('devops') || roleId.includes('cloud')) {
      return 'devops'
    }
    return 'development'
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Briefcase className="h-6 w-6" />
          <span>Select Target Job Role</span>
        </CardTitle>
        <CardDescription>
          Choose a job role to analyze your resume against
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-6">
         
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid grid-cols-4">
            {categories.map((category) => (
              <TabsTrigger key={category.id} value={category.id}>
                {category.label}
              </TabsTrigger>
            ))}
          </TabsList>
          
          {categories.map((category) => (
            <TabsContent key={category.id} value={category.id} className="mt-6">
              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-32 bg-muted rounded-lg animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {jobRoles
                    .filter(role => category.id === 'all' || getRoleCategory(role.id) === category.id)
                    .map((role) => (
                      <button
                        key={role.id}
                        onClick={() => onSelectRole(role.id)}
                        disabled={isLoading}
                        className={`
                          relative p-4 rounded-lg border-2 text-left transition-all
                          hover:border-primary hover:shadow-lg
                          ${selectedRole === role.id 
                            ? 'border-primary bg-primary/5' 
                            : 'border-muted hover:bg-accent/50'
                          }
                          ${isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                        `}
                      >
                        {selectedRole === role.id && (
                          <div className="absolute -top-2 -right-2">
                            <div className="bg-primary text-primary-foreground rounded-full p-1">
                              <Check className="h-4 w-4" />
                            </div>
                          </div>
                        )}
                        
                        <div className="flex items-start justify-between mb-3">
                          <div className="p-2 rounded-md bg-primary/10">
                            <Briefcase className="h-5 w-5 text-primary" />
                          </div>
                          <Badge variant="secondary" className="ml-2">
                            {role.skillCount} skills
                          </Badge>
                        </div>
                        
                        <h3 className="font-semibold text-lg mb-1">{role.name}</h3>
                        <p className="text-sm text-muted-foreground mb-3">
                          {role.description}
                        </p>
                        
                        <div className="flex items-center justify-between text-sm">
                          <span className="flex items-center">
                            <TrendingUp className="h-3 w-3 mr-1" />
                            High Demand
                          </span>
                          {role.averageSalary && (
                            <span className="font-medium text-green-600 dark:text-green-400">
                              ${role.averageSalary}k
                            </span>
                          )}
                        </div>
                      </button>
                    ))}
                </div>
              )}
            </TabsContent>
          ))}
        </Tabs>
        
         
        {selectedRole && (
          <div className="rounded-lg border bg-gradient-to-r from-primary/5 to-primary/10 p-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-semibold flex items-center">
                  <Sparkles className="h-4 w-4 mr-2" />
                  Selected: {jobRoles.find(r => r.id === selectedRole)?.name || 'Job Role'}
                </h4>
                <p className="text-sm text-muted-foreground mt-1">
                  Your resume will be analyzed against this role's requirements
                </p>
              </div>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => onSelectRole(null)}
                disabled={isLoading}
              >
                Clear
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default JobRoleSelector