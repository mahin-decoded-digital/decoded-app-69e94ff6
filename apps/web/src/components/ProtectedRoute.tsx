import { Navigate } from "react-router-dom"
import { useAppStore } from "@/stores/useAppStore"
import { ReactNode } from "react"

export function ProtectedRoute({ 
  children, 
  allowedRoles 
}: { 
  children: ReactNode, 
  allowedRoles?: string[] 
}) {
  const currentUser = useAppStore(state => state.currentUser)

  if (!currentUser) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center">
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Access Denied</h2>
        <p className="text-slate-600 mb-6">You don't have permission to view this page.</p>
        <p className="text-sm text-slate-500">Current role: {currentUser.role}</p>
      </div>
    )
  }

  return <>{children}</>
}
