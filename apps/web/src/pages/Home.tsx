import { useNavigate } from "react-router-dom"
import { useAppStore } from "@/stores/useAppStore"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {ArrowRight, QrCode, Wallet, ShieldCheck, ListChecks} from "lucide-react"

export default function Home() {
  const navigate = useNavigate()
  const currentUser = useAppStore(state => state.currentUser)

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-zinc-900 text-white overflow-hidden">
        <div className="absolute inset-0 z-0">
          <video
            className="w-full h-full object-cover opacity-40"
            autoPlay
            loop
            muted
            playsInline
            poster="https://images.pexels.com/photos/29996419/pexels-photo-29996419.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
          >
            <source src="https://cdn.coverr.co/videos/coverr-horses-running-1080p.mp4" type="video/mp4" />
          </video>
        </div>
        <div className="relative z-10 max-w-5xl mx-auto px-6 py-24 sm:py-32 flex flex-col items-center text-center">
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight mb-6">
            Elevate Your Race Day Experience
          </h1>
          <p className="text-lg sm:text-xl text-zinc-300 max-w-2xl mb-10">
            A seamless digital wallet, exclusive gated access, and effortless token redemption all powered by QR codes.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            {currentUser ? (
              <Button size="lg" onClick={() => navigate('/wallet')} className="text-lg px-8">
                Go to Wallet
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            ) : (
              <>
                <Button size="lg" onClick={() => navigate('/login')} className="text-lg px-8">
                  Sign In
                </Button>
                <Button size="lg" variant="outline" onClick={() => navigate('/login')} className="text-lg px-8 bg-black/20 text-white border-zinc-500 hover:bg-black/40">
                  Register Now
                </Button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6 max-w-6xl mx-auto flex-1 w-full">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight mb-4">How It Works</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Experience the future of race day events with our unified digital platform.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-none shadow-md bg-card/50">
            <CardHeader>
              <div className="w-12 h-12 bg-primary/10 flex items-center justify-center rounded-lg mb-4 text-primary">
                <ListChecks className="w-6 h-6" />
              </div>
              <CardTitle>Pick Up Swinger</CardTitle>
              <CardDescription>
                Collect your physical swinger and link it to your account with a simple scan.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-none shadow-md bg-card/50">
            <CardHeader>
              <div className="w-12 h-12 bg-primary/10 flex items-center justify-center rounded-lg mb-4 text-primary">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <CardTitle>Gated Access</CardTitle>
              <CardDescription>
                Verified owners and VIPs get exclusive access to premium areas automatically.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-none shadow-md bg-card/50">
            <CardHeader>
              <div className="w-12 h-12 bg-primary/10 flex items-center justify-center rounded-lg mb-4 text-primary">
                <Wallet className="w-6 h-6" />
              </div>
              <CardTitle>Digital Wallet</CardTitle>
              <CardDescription>
                Manage your digital tokens, view transaction history, and check your balance anywhere.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-none shadow-md bg-card/50">
            <CardHeader>
              <div className="w-12 h-12 bg-primary/10 flex items-center justify-center rounded-lg mb-4 text-primary">
                <QrCode className="w-6 h-6" />
              </div>
              <CardTitle>Scan & Redeem</CardTitle>
              <CardDescription>
                Redeem your stub for tokens and purchase drinks effortlessly from vendors.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {!currentUser && (
          <div className="mt-20 text-center">
            <Card className="max-w-2xl mx-auto bg-zinc-50 border-zinc-200">
              <CardContent className="pt-6">
                <h3 className="text-xl font-bold mb-2">Ready to join the action?</h3>
                <p className="text-muted-foreground mb-6">Create your profile to start using the Race QR ecosystem.</p>
                <Button size="lg" onClick={() => navigate('/login')}>
                  Get Started
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
      </section>
    </div>
  )
}