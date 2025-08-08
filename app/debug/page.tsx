'use client'
import { useState } from 'react'
import { Box, Card, CardContent, Typography, Button, TextField, Alert, Paper, Accordion, AccordionSummary, AccordionDetails, Chip } from '@mui/material'
import { ExpandMore, Send, Code, BugReport } from '@mui/icons-material'

const apiEndpoints = [
  {
    name: 'Register',
    method: 'POST',
    url: '/api/auth/register',
    description: 'Create new user account and send OTP',
    payload: { username: 'testuser', email: 'test@gmail.com', password: 'Test123!' }
  },
  {
    name: 'Verify OTP',
    method: 'POST',
    url: '/api/auth/verify-otp',
    description: 'Verify OTP code',
    payload: { username: 'testuser', otp: '123456' }
  },
  {
    name: 'Profile',
    method: 'POST',
    url: '/api/auth/profile',
    description: 'Add profile information',
    payload: { username: 'testuser', firstName: 'Test', lastName: 'User' }
  },
  {
    name: 'Address',
    method: 'POST',
    url: '/api/auth/address',
    description: 'Add address information',
    payload: { username: 'testuser', country: 'United States', city: 'New York', address: '123 Main St', zipCode: '10001' }
  },
  {
    name: 'Role',
    method: 'POST',
    url: '/api/auth/role',
    description: 'Set user role and complete registration',
    payload: { username: 'testuser', role: 'Content Creator' }
  }
]

export default function DebugPage() {
  const [responses, setResponses] = useState<Record<string, any>>({})
  const [loading, setLoading] = useState<Record<string, boolean>>({})
  const [customPayloads, setCustomPayloads] = useState<Record<string, string>>({})

  const testAPI = async (endpoint: any) => {
    setLoading(prev => ({ ...prev, [endpoint.name]: true }))
    
    try {
      const payload = customPayloads[endpoint.name] 
        ? JSON.parse(customPayloads[endpoint.name])
        : endpoint.payload

      const response = await fetch(endpoint.url, {
        method: endpoint.method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      
      const data = await response.json()
      setResponses(prev => ({
        ...prev,
        [endpoint.name]: {
          status: response.status,
          statusText: response.statusText,
          data,
          timestamp: new Date().toLocaleTimeString()
        }
      }))
    } catch (error) {
      setResponses(prev => ({
        ...prev,
        [endpoint.name]: {
          status: 'ERROR',
          error: error instanceof Error ? error.message : 'Unknown error',
          timestamp: new Date().toLocaleTimeString()
        }
      }))
    } finally {
      setLoading(prev => ({ ...prev, [endpoint.name]: false }))
    }
  }

  const updatePayload = (endpointName: string, value: string) => {
    setCustomPayloads(prev => ({ ...prev, [endpointName]: value }))
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', p: 3 }}>
      <Typography variant="h3" gutterBottom textAlign="center" color="primary">
        API Debug Console
      </Typography>
      
      <Alert severity="info" sx={{ mb: 3 }}>
        Test all authentication API endpoints. Modify payloads as needed for testing different scenarios.
      </Alert>

      {apiEndpoints.map((endpoint) => (
        <Accordion key={endpoint.name} sx={{ mb: 2 }}>
          <AccordionSummary expandIcon={<ExpandMore />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
              <Chip 
                label={endpoint.method} 
                color={endpoint.method === 'POST' ? 'primary' : 'secondary'}
                size="small"
              />
              <Typography variant="h6">{endpoint.name}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ ml: 'auto' }}>
                {endpoint.url}
              </Typography>
            </Box>
          </AccordionSummary>
          
          <AccordionDetails>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {endpoint.description}
            </Typography>
            
            <TextField
              label="Request Payload (JSON)"
              multiline
              rows={4}
              fullWidth
              value={customPayloads[endpoint.name] || JSON.stringify(endpoint.payload, null, 2)}
              onChange={(e) => updatePayload(endpoint.name, e.target.value)}
              sx={{ mb: 2 }}
              variant="outlined"
            />
            
            <Button
              variant="contained"
              startIcon={<Send />}
              onClick={() => testAPI(endpoint)}
              disabled={loading[endpoint.name]}
              sx={{ mb: 2 }}
            >
              {loading[endpoint.name] ? 'Testing...' : 'Test API'}
            </Button>
            
            {responses[endpoint.name] && (
              <Paper sx={{ p: 2, bgcolor: 'grey.50' }}>
                <Typography variant="subtitle2" gutterBottom>
                  Response ({responses[endpoint.name].timestamp}):
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <Chip 
                    label={`${responses[endpoint.name].status} ${responses[endpoint.name].statusText || ''}`}
                    color={responses[endpoint.name].status < 300 ? 'success' : 'error'}
                    size="small"
                  />
                </Box>
                <TextField
                  multiline
                  rows={6}
                  fullWidth
                  value={JSON.stringify(responses[endpoint.name].data || responses[endpoint.name].error, null, 2)}
                  InputProps={{ readOnly: true }}
                  variant="outlined"
                  sx={{ 
                    '& .MuiInputBase-input': { 
                      fontFamily: 'monospace',
                      fontSize: '0.875rem'
                    }
                  }}
                />
              </Paper>
            )}
          </AccordionDetails>
        </Accordion>
      ))}
      
      <Paper sx={{ p: 3, mt: 4, bgcolor: 'warning.light' }}>
        <Typography variant="h6" gutterBottom>
          <BugReport sx={{ mr: 1, verticalAlign: 'middle' }} />
          Testing Tips
        </Typography>
        <Typography variant="body2">
          • Test endpoints in sequence for complete registration flow<br/>
          • Use the same username across all tests<br/>
          • Check Firebase console for data persistence<br/>
          • Verify email delivery for OTP codes<br/>
          • Test error scenarios with invalid data
        </Typography>
      </Paper>
    </Box>
  )
}