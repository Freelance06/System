import { create } from 'zustand'

interface RegistrationData {
  email: string
  password: string
  username: string
  firstName: string
  lastName: string
  country: string
  city: string
  address: string
  zipCode: string
  role: string
}

interface AppState {
  showRegisterModal: boolean
  registrationStep: 'email' | 'otp' | 'profile' | 'address' | 'role'
  registrationData: Partial<RegistrationData>
  setShowRegisterModal: (show: boolean) => void
  setRegistrationStep: (step: 'email' | 'otp' | 'profile' | 'address' | 'role') => void
  updateRegistrationData: (data: Partial<RegistrationData>) => void
  resetRegistration: () => void
}

export const useAppStore = create<AppState>((set) => ({
  showRegisterModal: false,
  registrationStep: 'email',
  registrationData: {},
  setShowRegisterModal: (show) => set({ showRegisterModal: show }),
  setRegistrationStep: (step) => set({ registrationStep: step }),
  updateRegistrationData: (data) => set((state) => ({ 
    registrationData: { ...state.registrationData, ...data } 
  })),
  resetRegistration: () => set({ 
    registrationStep: 'email', 
    registrationData: {},
    showRegisterModal: false 
  })
}))