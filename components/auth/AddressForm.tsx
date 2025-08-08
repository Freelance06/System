'use client'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { TextField, Button, Box, Typography, MenuItem, InputAdornment, CircularProgress, List, ListItem, ListItemIcon, ListItemText } from '@mui/material'
import { LocationOn, LocationCity, Home, LocalPostOffice, CheckCircle, RadioButtonUnchecked, TextFields, AbcOutlined, Numbers } from '@mui/icons-material'
import { motion } from 'framer-motion'
import { useState } from 'react'
import { useAppStore } from '@/lib/store'
import { countries } from '@/lib/countries'
import toast from 'react-hot-toast'

const schema = z.object({
  country: z.string().min(1, 'Please select a country'),
  city: z.string()
    .min(2, 'City must be at least 2 characters')
    .max(100, 'City must be at most 100 characters')
    .regex(/^[a-zA-Z\s.-]+$/, 'City can only contain letters, spaces, dots, and hyphens')
    .transform(val => val.trim().replace(/\s+/g, ' ').replace(/\b\w/g, l => l.toUpperCase())),
  address: z.string()
    .min(5, 'Address must be at least 5 characters')
    .max(200, 'Address must be at most 200 characters')
    .transform(val => val.trim().replace(/\s+/g, ' ')),
  zipCode: z.string().min(1, 'Zip code is required')
}).refine((data) => {
  const country = countries.find(c => c.name === data.country)
  if (country && country.zipRegex) {
    return country.zipRegex.test(data.zipCode)
  }
  return true
}, {
  message: 'Invalid zip code format for selected country',
  path: ['zipCode']
})

type FormData = z.infer<typeof schema>

const getCityRequirements = (city: string) => {
  return [
    { text: '2-100 characters long', met: city.length >= 2 && city.length <= 100, icon: TextFields },
    { text: 'Only letters, spaces, dots, and hyphens', met: /^[a-zA-Z\s.-]*$/.test(city), icon: AbcOutlined }
  ]
}

const getAddressRequirements = (address: string) => {
  return [
    { text: '5-200 characters long', met: address.length >= 5 && address.length <= 200, icon: TextFields }
  ]
}

const getZipCodeRequirements = (zipCode: string, country: string) => {
  const countryData = countries.find(c => c.name === country)
  const isValidFormat = countryData ? countryData.zipRegex.test(zipCode) : zipCode.length > 0
  return [
    { text: 'Valid format for selected country', met: isValidFormat, icon: Numbers }
  ]
}

export default function AddressForm() {
  const { updateRegistrationData, setRegistrationStep } = useAppStore()
  const [loading, setLoading] = useState(false)
  
  const { register, handleSubmit, formState: { errors }, watch } = useForm<FormData>({
    resolver: zodResolver(schema)
  })
  
  const selectedCountry = watch('country')
  const watchedCity = watch('city', '')
  const watchedAddress = watch('address', '')
  const watchedZipCode = watch('zipCode', '')
  const getZipCodePlaceholder = () => {
    const country = countries.find(c => c.name === selectedCountry)
    if (!country) return 'Zip Code'
    
    switch (country.code) {
      case 'US': return '12345 or 12345-6789'
      case 'CA': return 'A1A 1A1'
      case 'GB': return 'SW1A 1AA'
      case 'DE': case 'FR': case 'IT': case 'ES': return '12345'
      case 'JP': return '123-4567'
      case 'IN': return '123456'
      case 'AU': return '1234'
      default: return 'Zip Code'
    }
  }

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    const { registrationData } = useAppStore.getState()
    
    try {
      const response = await fetch('/api/auth/address', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: registrationData.username,
          country: data.country,
          city: data.city,
          address: data.address,
          zipCode: data.zipCode
        })
      })
      
      if (response.ok) {
        updateRegistrationData(data)
        toast.success('Address information saved!')
        setRegistrationStep('role')
      } else {
        const errorData = await response.json()
        toast.error(errorData.error || 'Failed to save address')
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
          Where are you located?
        </Typography>
        
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <TextField
            {...register('country')}
            select
            label="Country"
            error={!!errors.country}
            helperText={errors.country?.message}
            fullWidth
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LocationOn color="action" />
                </InputAdornment>
              ),
            }}
          >
            <MenuItem value="">
              <em>Select a country</em>
            </MenuItem>
            {countries.map((country) => (
              <MenuItem key={country.code} value={country.name}>
                {country.name}
              </MenuItem>
            ))}
          </TextField>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Box>
            <TextField
              {...register('city')}
              label="City"
              error={!!errors.city}
              helperText={errors.city?.message}
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LocationCity color="action" />
                  </InputAdornment>
                ),
              }}
            />

          </Box>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <Box>
            <TextField
              {...register('address')}
              label="Street Address"
              error={!!errors.address}
              helperText={errors.address?.message}
              fullWidth
              multiline
              rows={2}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start" sx={{ alignSelf: 'flex-start', mt: 1 }}>
                    <Home color="action" />
                  </InputAdornment>
                ),
              }}
            />

          </Box>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <Box>
            <TextField
              {...register('zipCode')}
              label="Zip Code"
              placeholder={getZipCodePlaceholder()}
              error={!!errors.zipCode}
              helperText={errors.zipCode?.message}
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LocalPostOffice color="action" />
                  </InputAdornment>
                ),
              }}
            />
            {watchedZipCode && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                transition={{ duration: 0.3 }}
              >
                <Box sx={{ mt: 1 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                    Zip Code Requirements:
                  </Typography>
                  <List dense sx={{ py: 0 }}>
                    {getZipCodeRequirements(watchedZipCode, selectedCountry).map((req, index) => {
                      const IconComponent = req.icon
                      return (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.2, delay: index * 0.1 }}
                        >
                          <ListItem sx={{ py: 0.25, px: 0 }}>
                            <ListItemIcon sx={{ minWidth: 28 }}>
                              <motion.div
                                animate={req.met ? { scale: [1, 1.2, 1], rotate: [0, 10, 0] } : {}}
                                transition={{ duration: 0.3 }}
                              >
                                {req.met ? (
                                  <CheckCircle color="success" sx={{ fontSize: 16 }} />
                                ) : (
                                  <IconComponent color="disabled" sx={{ fontSize: 16 }} />
                                )}
                              </motion.div>
                            </ListItemIcon>
                            <ListItemText 
                              primary={req.text}
                              primaryTypographyProps={{
                                variant: 'caption',
                                color: req.met ? 'success.main' : 'text.secondary',
                                sx: { textDecoration: req.met ? 'none' : 'line-through' }
                              }}
                            />
                          </ListItem>
                        </motion.div>
                      )
                    })}
                  </List>
                </Box>
              </motion.div>
            )}
          </Box>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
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