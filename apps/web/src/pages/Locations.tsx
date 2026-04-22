import { useState } from "react"
import { useAppStore } from "@/stores/useAppStore"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MapPin, QrCode, CheckCircle, XCircle } from "lucide-react"

export default function Locations() {
  const locations = useAppStore(s => s.locations)
  const processScan = useAppStore(s => s.processScan)
  const currentUser = useAppStore(s => s.currentUser)
  const [scanResult, setScanResult] = useState<{ locationId: string, success: boolean, message: string } | null>(null)

  const handleScan = async (locationId: string) => {
    const result = await processScan(locationId)
    setScanResult({
      locationId,
      ...result
    })

    // clear after 5s
    setTimeout(() => {
      setScanResult(null)
    }, 5000)
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">QR Code Simulator</h1>
        <p className="text-slate-500 mt-1">
          Simulate scanning QR codes placed around the venue. 
          {currentUser ? ` You are logged in as ${currentUser.name} (${currentUser.role}).` : " You are not logged in."}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {locations.map(loc => {
          const isTargetResult = scanResult?.locationId === loc.id

          return (
            <Card key={loc.id} className="flex flex-col border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <CardHeader className="bg-slate-50/50 pb-4 border-b border-slate-100">
                <div className="flex justify-between items-start gap-4">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-primary" />
                    {loc.name}
                  </CardTitle>
                </div>
                <CardDescription className="mt-2">{loc.description}</CardDescription>
              </CardHeader>
              
              <CardContent className="flex-1 pt-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="outline" className="bg-slate-50">Type: {loc.type.replace('_', ' ')}</Badge>
                    {loc.tokenValue && (
                      <Badge variant="secondary" className="bg-primary/10 text-primary">
                        {loc.tokenValue} Tokens
                      </Badge>
                    )}
                  </div>
                  {loc.requiredRoles && loc.requiredRoles.length > 0 && (
                    <div className="text-sm">
                      <span className="text-slate-500">Requires role: </span>
                      <span className="font-medium text-slate-700 capitalize">{loc.requiredRoles.join(', ')}</span>
                    </div>
                  )}
                </div>

                {isTargetResult && (
                  <div className={`mt-4 p-3 rounded-md flex items-start gap-2 text-sm ${
                    scanResult.success ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'
                  }`}>
                    {scanResult.success ? <CheckCircle className="w-5 h-5 shrink-0" /> : <XCircle className="w-5 h-5 shrink-0" />}
                    <p className="font-medium">{scanResult.message}</p>
                  </div>
                )}
              </CardContent>

              <CardFooter className="pt-0 pb-4 px-6 mt-auto">
                <Button 
                  onClick={() => handleScan(loc.id)} 
                  className="w-full shadow-sm"
                  variant="default"
                >
                  <QrCode className="w-4 h-4 mr-2" />
                  Simulate Scan
                </Button>
              </CardFooter>
            </Card>
          )
        })}
      </div>
    </div>
  )
}