'use client'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { FormControl, FormLabel, RadioGroup, FormControlLabel, Radio, Button, Box, Typography, Card, CardContent, CircularProgress } from '@mui/material'
import { Campaign, Create, Palette } from '@mui/icons-material'
import { motion } from 'framer-motion'
import { useState } from 'react'
import { useAppStore } from '@/lib/store'
import toast from 'react-hot-toast'

const schema = z.object({
  role: z.enum(['Marketing Lead', 'Content Creator', 'Graphics Designer'], {
    required_error: 'Please select a role'
  })
})

type FormData = z.infer<typeof schema>

const roleOptions = [
  { value: 'Marketing Lead', icon: Campaign, description: 'Lead marketing strategies and campaigns' },
  { value: 'Content Creator', icon: Create, description: 'Create engaging content and copy' },
  { value: 'Graphics Designer', icon: Palette, description: 'Design visual content and graphics' }
]

export default function RoleForm() {
  const { updateRegistrationData, resetRegistration } = useAppStore()
  const [loading, setLoading] = useState(false)
  const [selectedRole, setSelectedRole] = useState('')
  
  const { register, handleSubmit, formState: { errors }, setValue } = useForm<FormData>({
    resolver: zodResolver(schema)
  })

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    const { registrationData } = useAppStore.getState()
    
    try {
      const response = await fetch('/api/auth/role', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-csrf-token': Math.random().toString(36).substring(2) + Date.now().toString(36)
        },
        body: JSON.stringify({
          username: registrationData.username,
          role: data.role
        })
      })
      
      if (response.ok) {
        updateRegistrationData(data)
        toast.success('🎉 Registration completed successfully!')
        resetRegistration()
        // Navigate back to home page
        setTimeout(() => {
          window.location.href = '/'
        }, 2000)
      } else {
        const errorData = await response.json()
        toast.error(errorData.error || 'Role save failed')
      }
    } catch (error) {
      toast.error('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }
  
  const handleRoleSelect = (role: string) => {
    setSelectedRole(role)
    setValue('role', role as any)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Typography variant="h6" textAlign="center" gutterBottom>
          What's your role in content creation?
        </Typography>
        <Typography variant="body2" textAlign="center" color="text.secondary" sx={{ mb: 2 }}>
          Choose the role that best describes your expertise
        </Typography>
        
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {roleOptions.map((option, index) => {
            const IconComponent = option.icon
            return (
              <motion.div
                key={option.value}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card 
                  sx={{ 
                    cursor: 'pointer',
                    border: selectedRole === option.value ? 2 : 1,
                    borderColor: selectedRole === option.value ? 'primary.main' : 'divider',
                    backgroundColor: selectedRole === option.value ? 'primary.50' : 'background.paper',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      borderColor: 'primary.main',
                      transform: 'translateY(-2px)',
                      boxShadow: 3
                    }
                  }}
                  onClick={() => handleRoleSelect(option.value)}
                >
                  <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 2 }}>
                    <Radio
                      checked={selectedRole === option.value}
                      value={option.value}
                      {...register('role')}
                      sx={{ p: 0 }}
                    />
                    <IconComponent 
                      color={selectedRole === option.value ? 'primary' : 'action'} 
                      sx={{ fontSize: 28 }}
                    />
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography variant="subtitle1" fontWeight="medium">
                        {option.value}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {option.description}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </Box>
        
        {errors.role && (
          <Typography variant="caption" color="error" textAlign="center">
            {errors.role.message}
          </Typography>
        )}
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <Button 
            type="submit" 
            variant="contained" 
            fullWidth
            disabled={loading || !selectedRole}
            sx={{ 
              height: 48,
              background: 'linear-gradient(45deg, #d32f2f 30%, #c2185b 90%)',
              '&:hover': {
                background: 'linear-gradient(45deg, #9a0007 30%, #8c0032 90%)',
              }
            }}
          >
            {loading ? (
              <CircularProgress size={24} color="inherit" />
            ) : (
              '🎉 Complete Registration'
            )}
          </Button>
        </motion.div>
      </Box>
    </motion.div>
  )
}