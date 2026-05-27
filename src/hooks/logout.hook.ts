import { useRouter } from 'vue-router'
import { AuthService } from '../services/auth.service'

export function useLogout() {
  const router = useRouter()

  return (e: { message?: string } | null = null) => {
    if (e) {
      alert(e.message)
    }
    AuthService.clearAuth()
    router.push('/login')
  }
}
