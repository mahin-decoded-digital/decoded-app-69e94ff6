import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { useAppStore } from "@/stores/useAppStore"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, CheckCircle } from "lucide-react"

export default function Register() {
  const navigate = useNavigate()
  const registerUser = useAppStore(s => s.registerUser)
  const processScan = useAppStore(s => s.processScan)
  
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [email, setEmail] = useState("")
  const [consent, setConsent] = useState(false)

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !consent) return

    await registerUser({ name, phone, email })
    
    // Simulate first entrance check-in right after registration
    await processScan('loc_entrance_main')
    
    navigate("/wallet")
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <Link to="/login" className="flex items-center text-sm text-slate-500 hover:text-primary mb-4 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Login
        </Link>
        
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Fast Registration
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Enter your name to instantly receive your event wallet.
          </p>
        </div>

        <Card className="border-slate-200 shadow-lg">
          <CardHeader className="bg-slate-50 border-b border-slate-100">
            <CardTitle className="text-xl">New Attendee</CardTitle>
            <CardDescription>
              We keep it simple. Only your name is required.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleRegister} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-slate-900">Full Name <span className="text-red-500">*</span></Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="e.g. Jane Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="bg-white"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone" className="text-slate-700">Phone Number <span className="text-slate-400 font-normal">(Optional)</span></Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="e.g. +1 234 567 890"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="bg-white"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-slate-700">Email Address <span className="text-slate-400 font-normal">(Optional)</span></Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="e.g. jane@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-white"
                />
              </div>

              <div className="flex items-start space-x-3 pt-2 bg-slate-50 p-3 rounded-md border border-slate-100">
                <input
                  id="consent"
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary"
                  required
                />
                <Label htmlFor="consent" className="text-sm text-slate-600 leading-tight font-normal cursor-pointer">
                  I agree to quick event registration and attendance logging. <span className="text-red-500">*</span>
                </Label>
              </div>

              <Button 
                type="submit" 
                className="w-full" 
                size="lg" 
                disabled={!name.trim() || !consent}
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Register & Enter
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}