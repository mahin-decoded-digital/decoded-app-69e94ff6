import { ReactNode } from "react"
import { Link, useNavigate, useLocation } from "react-router-dom"
import { useAppStore } from "@/stores/useAppStore"
import { LogOut, QrCode, Wallet, LayoutDashboard, Menu, X, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState } from "react"

const LOGO_URL = "https://images.pexels.com/photos/26425630/pexels-photo-26425630.jpeg?auto=compress&cs=tinysrgb&h=350";

export function Layout({ children }: { children: ReactNode }) {
  const currentUser = useAppStore(s => s.currentUser)
  const setCurrentUser = useAppStore(s => s.setCurrentUser)
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogout = () => {
    setCurrentUser(null)
    navigate("/login")
  }

  const navLinks = []
  
  if (currentUser) {
    navLinks.push({ path: "/wallet", label: "My Wallet", icon: Wallet })
    navLinks.push({ path: "/scan-test", label: "Scan QRs", icon: QrCode })
    if (currentUser.role === "admin" || currentUser.role === "steward") {
      navLinks.push({ path: "/admin", label: "Dashboard", icon: LayoutDashboard })
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <style dangerouslySetInnerHTML={{__html: `
        :root {
          --primary: 175 75% 25%;
          --primary-foreground: 180 100% 97%;
        }
      `}} />
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link to="/" className="flex items-center gap-3">
                <img src={LOGO_URL} alt="RaceQR logo" className="h-8 w-auto object-contain" crossOrigin="anonymous" />
                <span className="text-xl font-bold tracking-tight text-slate-900">RaceQR</span>
              </Link>
            </div>

            {/* Desktop Nav */}
            <div className="hidden md:flex md:items-center md:space-x-4">
              {navLinks.map(link => {
                const Icon = link.icon
                const isActive = location.pathname === link.path || (link.path === '/wallet' && location.pathname === '/')
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      isActive 
                        ? "bg-primary/10 text-primary" 
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {link.label}
                  </Link>
                )
              })}
              
              {currentUser ? (
                <div className="flex items-center gap-4 ml-4 pl-4 border-l border-slate-200">
                  <div className="text-sm">
                    <p className="font-medium text-slate-900 leading-none">{currentUser.name}</p>
                    <p className="text-slate-500 text-xs mt-1 capitalize">{currentUser.role}</p>
                  </div>
                  <Button variant="ghost" size="icon" onClick={handleLogout} title="Log out">
                    <LogOut className="w-5 h-5 text-slate-500" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-3 ml-4 pl-4 border-l border-slate-200">
                  <Link to="/login">
                    <Button variant="ghost">Log in</Button>
                  </Link>
                  <Link to="/register">
                    <Button>Register</Button>
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="flex items-center md:hidden">
              <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white">
            <div className="px-2 pt-2 pb-3 space-y-1">
              {navLinks.map(link => {
                const Icon = link.icon
                const isActive = location.pathname === link.path
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3 py-3 rounded-md text-base font-medium ${
                      isActive 
                        ? "bg-primary/10 text-primary" 
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {link.label}
                  </Link>
                )
              })}
              
              {currentUser ? (
                <div className="mt-4 pt-4 border-t border-slate-200 px-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-slate-900">{currentUser.name}</p>
                      <p className="text-slate-500 text-sm capitalize">{currentUser.role}</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => {
                      handleLogout()
                      setMobileMenuOpen(false)
                    }}>
                      <LogOut className="w-4 h-4 mr-2" />
                      Logout
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="mt-4 pt-4 border-t border-slate-200 px-3 flex flex-col gap-2">
                  <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="outline" className="w-full">Log in</Button>
                  </Link>
                  <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                    <Button className="w-full">Register</Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {children}
      </main>
    </div>
  )
}