import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { useAppStore } from "@/stores/useAppStore"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Search, ArrowRight, User } from "lucide-react"

const LOGO_URL = "https://decoded-studios-storage.s3.ap-southeast-2.amazonaws.com/public/pexels-anjana-c-169994-674010-424ccdc8.jpg";

export default function Login() {
  const navigate = useNavigate()
  const users = useAppStore(s => s.users)
  const loginUser = useAppStore(s => s.loginUser)
  const processScan = useAppStore(s => s.processScan)
  const [selectedUserId, setSelectedUserId] = useState("")

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedUserId) return

    const user = await loginUser(selectedUserId)
    if (user) {
      await processScan('loc_entrance_return')
      navigate("/wallet")
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <div className="flex flex-col items-center justify-center text-center">
          <img src={LOGO_URL} alt="Logo" className="h-12 w-auto object-contain" crossOrigin="anonymous" />
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-6">
            Welcome to RaceQR
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            The simplest way to check in, track rewards, and enjoy the event.
          </p>
        </div>

        <Card className="border-slate-200 shadow-lg">
          <CardHeader className="bg-slate-50 border-b border-slate-100 pb-6">
            <CardTitle className="text-xl flex items-center gap-2">
              <Search className="w-5 h-5 text-primary" />
              Returning Attendee
            </CardTitle>
            <CardDescription>
              Select your profile to simulate a fast returning check-in.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="user">Select User Profile</Label>
                <Select
                  id="user"
                  value={selectedUserId}
                  onChange={(e) => setSelectedUserId(e.target.value)}
                  required
                  className="w-full"
                >
                  <option value="" disabled>Choose a profile...</option>
                  {users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name} ({user.role}) {user.isVerified ? '✓' : ''}
                    </option>
                  ))}
                </Select>
                <p className="text-xs text-slate-500">
                  (In a real app, scanning the return QR would securely authenticate your device.)
                </p>
              </div>

              <Button type="submit" className="w-full" size="lg" disabled={!selectedUserId}>
                Fast Check-In
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-300" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-slate-50 text-slate-500 rounded-full">Or</span>
          </div>
        </div>

        <Card className="border-primary/20 bg-primary/5 shadow-sm">
          <CardContent className="pt-6 flex flex-col items-center text-center space-y-4">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">New to the Event?</h3>
              <p className="text-sm text-slate-600 mt-1">
                Register in seconds. No lengthy forms. Get your wallet and start earning tokens.
              </p>
            </div>
            <Link to="/register" className="w-full">
              <Button variant="outline" className="w-full border-primary text-primary hover:bg-primary hover:text-primary-foreground">
                <User className="w-4 h-4 mr-2" />
                Register Now
              </Button>
            </Link>
          </CardContent>
        </Card>

      </div>
    </div>
  )
}