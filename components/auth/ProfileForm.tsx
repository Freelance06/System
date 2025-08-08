'use client'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { TextField, Button, Box, Typography, InputAdornment, CircularProgress, List, ListItem, ListItemIcon, ListItemText } from '@mui/material'
import { Person, CheckCircle, RadioButtonUnchecked, TextFields, AbcOutlined } from '@mui/icons-material'
import { motion } from 'framer-motion'
import { useState } from 'react'
import { useAppStore } from '@/lib/store'
import toast from 'react-hot-toast'

const schema = z.object({
  firstName: z.string()
    .min(2, 'First name must be at least 2 characters')
    .max(50, 'First name must be at most 50 characters')
    .regex(/^[a-zA-Z\s]+$/, 'First name can only contain letters and spaces')
    .transform(val => val.trim().replace(/\s+/g, ' ').replace(/\b\w/g, l => l.toUpperCase())),
  lastName: z.string()
    .min(2, 'Last name must be at least 2 characters')
    .max(50, 'Last name must be at most 50 characters')
    .regex(/^[a-zA-Z\s]+$/, 'Last name can only contain letters and spaces')
    .transform(val => val.trim().replace(/\s+/g, ' ').replace(/\b\w/g, l => l.toUpperCase()))
})

type FormData = z.infer<typeof schema>

const getNameRequirements = (name: string) => {
  return [
    { text: '2-50 characters long', met: name.length >= 2 && name.length <= 50, icon: TextFields },
    { text: 'Only letters and spaces', met: /^[a-zA-Z\s]*$/.test(name), icon: AbcOutlined }
  ]
}

export default function ProfileForm() {
  const { updateRegistrationData, setRegistrationStep } = useAppStore()
  const [loading, setLoading] = useState(false)
  
  const { register, handleSubmit, formState: { errors }, watch } = useForm<FormData>({
    resolver: zodResolver(schema)
  })
  
  const watchedFirstName = watch('firstName', '')
  const watchedLastName = watch('lastName', '')

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    const { registrationData } = useAppStore.getState()
    
    try {
      const response = await fetch('/api/auth/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: registrationData.username,
          firstName: data.firstName,
          lastName: data.lastName
        })
      })
      
      if (response.ok) {
        updateRegistrationData(data)
        toast.success('Profile information saved!')
        setRegistrationStep('address')
      } else {
        const errorData = await response.json()
        toast.error(errorData.error || 'Failed to save profile')
      }
    } catch (error) {
      toast.error('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        <Typography variant="h6" textAlign="center" gutterBottom>
          Tell us about yourself
        </Typography>
        
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <Box>
            <TextField
              {...register('firstName')}
              label="First Name"
              error={!!errors.firstName}
              helperText={errors.firstName?.message}
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Person color="action" />
                  </InputAdornment>
                ),
              }}
            />

          </Box>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Box>
            <TextField
              {...register('lastName')}
              label="Last Name"
              error={!!errors.lastName}
              helperText={errors.lastName?.message}
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Person color="action" />
                  </InputAdornment>
                ),
              }}
            />

          </Box>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <Button 
            type="submit" 
            variant="contained" 
            fullWidth
            disabled={loading}
            sx={{ height: 48 }}
          >
            {loading ? <CircularProgress size={24} color="inherit" /> : 'Continue'}
          </Button>
        </motion.div>
      </Box>
    </motion.div>
  )
}