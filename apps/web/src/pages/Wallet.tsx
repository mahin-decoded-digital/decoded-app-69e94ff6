import { useAppStore } from "@/stores/useAppStore"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Wallet as WalletIcon, Clock, Plus, Minus, ShieldCheck, Tag } from "lucide-react"

export default function Wallet() {
  const currentUser = useAppStore(s => s.currentUser)
  const transactions = useAppStore(s => s.transactions)
  const checkIns = useAppStore(s => s.checkIns)
  const locations = useAppStore(s => s.locations)

  if (!currentUser) return null

  const userTransactions = transactions.filter(t => t.userId === currentUser.id)
  const userCheckIns = checkIns.filter(c => c.userId === currentUser.id)

  const formatTime = (isoString: string) => {
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  const formatDate = (isoString: string) => {
    return new Date(isoString).toLocaleDateString()
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Your Wallet</h1>
          <p className="text-slate-500 mt-1">Manage your tokens and view recent activity.</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={currentUser.isVerified ? "default" : "secondary"} className="capitalize text-sm px-3 py-1">
            {currentUser.isVerified && <ShieldCheck className="w-3 h-3 mr-1" />}
            Role: {currentUser.role}
          </Badge>
          {currentUser.role === 'owner' && (
            <Badge variant="outline" className="border-amber-500 text-amber-700 bg-amber-50 px-3 py-1">
              <Tag className="w-3 h-3 mr-1" />
              {currentUser.hasPickedUpSwinger 
                ? (currentUser.hasRedeemedSwinger ? 'Swinger Redeemed' : 'Swinger Active')
                : 'No Swinger'}
            </Badge>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-1 border-none bg-gradient-to-br from-primary to-teal-800 text-white shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <WalletIcon className="w-32 h-32" />
          </div>
          <CardHeader>
            <CardTitle className="text-teal-100 font-medium text-lg">Current Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <span className="text-6xl font-extrabold tracking-tighter">{currentUser.walletBalance}</span>
              <span className="text-teal-200 text-xl font-medium">Tokens</span>
            </div>
            <p className="mt-6 text-sm text-teal-100/80">
              Redeem tokens at vendor kiosks or drinks stations around the venue.
            </p>
          </CardContent>
        </Card>

        <div className="md:col-span-2 space-y-6">
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-slate-500" />
                <CardTitle className="text-lg">Recent Transactions</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {userTransactions.length === 0 ? (
                <div className="p-8 text-center text-slate-500">
                  <p>No token transactions yet.</p>
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {userTransactions.map((tx) => (
                    <li key={tx.id} className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className={`p-2 rounded-full ${tx.type === 'credit' ? 'bg-green-100 text-green-700' : 'bg-rose-100 text-rose-700'}`}>
                          {tx.type === 'credit' ? <Plus className="w-5 h-5" /> : <Minus className="w-5 h-5" />}
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{tx.description}</p>
                          <p className="text-xs text-slate-500">{formatDate(tx.timestamp)} at {formatTime(tx.timestamp)}</p>
                        </div>
                      </div>
                      <div className={`font-bold text-lg ${tx.type === 'credit' ? 'text-green-600' : 'text-slate-900'}`}>
                        {tx.type === 'credit' ? '+' : '-'}{tx.amount}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4">
              <CardTitle className="text-lg">Check-in History</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {userCheckIns.length === 0 ? (
                <div className="p-8 text-center text-slate-500">
                  <p>No check-ins yet.</p>
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {userCheckIns.map((ci) => {
                    const loc = locations.find(l => l.id === ci.locationId)
                    return (
                      <li key={ci.id} className="p-4 flex items-center justify-between">
                        <div>
                          <p className="font-medium text-slate-900">{loc?.name || 'Unknown Location'}</p>
                          <p className="text-xs text-slate-500">{formatDate(ci.timestamp)} at {formatTime(ci.timestamp)}</p>
                        </div>
                        <Badge variant={ci.success ? "secondary" : "destructive"}>
                          {ci.success ? "Success" : "Denied"}
                        </Badge>
                      </li>
                    )
                  })}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}