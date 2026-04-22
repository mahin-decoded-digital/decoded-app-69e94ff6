import { useState } from "react"
import { useAppStore } from "@/stores/useAppStore"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Users, Activity, Wallet as WalletIcon, CreditCard, ShieldCheck } from "lucide-react"

export default function AdminDashboard() {
  const users = useAppStore(s => s.users)
  const checkIns = useAppStore(s => s.checkIns)
  const transactions = useAppStore(s => s.transactions)
  const locations = useAppStore(s => s.locations)
  const updateUserRole = useAppStore(s => s.updateUserRole)
  const creditTokens = useAppStore(s => s.creditTokens)
  
  const [selectedUserId, setSelectedUserId] = useState<string>("")
  const [creditAmount, setCreditAmount] = useState("10")
  const [creditReason, setCreditReason] = useState("Manual Staff Credit")

  const handleRoleChange = async (userId: string, role: any) => {
    const user = users.find(u => u.id === userId)
    if (user) {
      await updateUserRole(userId, role, user.isVerified)
    }
  }

  const handleVerifyChange = async (userId: string, isVerified: boolean) => {
    const user = users.find(u => u.id === userId)
    if (user) {
      await updateUserRole(userId, user.role, isVerified)
    }
  }

  const handleCredit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedUserId || !creditAmount || isNaN(Number(creditAmount))) return
    
    await creditTokens(selectedUserId, Number(creditAmount), creditReason)
    setSelectedUserId("")
    setCreditAmount("10")
    setCreditReason("Manual Staff Credit")
    alert("Tokens credited successfully.")
  }

  const formatDate = (isoString: string) => {
    return new Date(isoString).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })
  }

  // Analytics
  const totalTokensIssued = transactions.filter(t => t.type === 'credit').reduce((acc, t) => acc + t.amount, 0)
  const totalTokensSpent = transactions.filter(t => t.type === 'debit').reduce((acc, t) => acc + t.amount, 0)
  const totalCheckIns = checkIns.length

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Admin Dashboard</h1>
        <p className="text-slate-500 mt-1">Manage attendees, roles, and view event analytics.</p>
      </div>

      {/* Analytics Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-slate-200">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg"><Users className="w-6 h-6" /></div>
            <div>
              <p className="text-sm font-medium text-slate-500">Total Users</p>
              <p className="text-2xl font-bold text-slate-900">{users.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-slate-200">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-green-50 text-green-600 rounded-lg"><Activity className="w-6 h-6" /></div>
            <div>
              <p className="text-sm font-medium text-slate-500">Check-ins</p>
              <p className="text-2xl font-bold text-slate-900">{totalCheckIns}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-slate-200">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-amber-50 text-amber-600 rounded-lg"><WalletIcon className="w-6 h-6" /></div>
            <div>
              <p className="text-sm font-medium text-slate-500">Tokens Issued</p>
              <p className="text-2xl font-bold text-slate-900">{totalTokensIssued}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-slate-200">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-purple-50 text-purple-600 rounded-lg"><CreditCard className="w-6 h-6" /></div>
            <div>
              <p className="text-sm font-medium text-slate-500">Tokens Spent</p>
              <p className="text-2xl font-bold text-slate-900">{totalTokensSpent}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="users" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="users">User Management</TabsTrigger>
          <TabsTrigger value="credit">Manual Token Credit</TabsTrigger>
          <TabsTrigger value="activity">Recent Activity</TabsTrigger>
        </TabsList>

        <TabsContent value="users">
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100">
              <CardTitle>Role & Verification Management</CardTitle>
              <CardDescription>Update roles and verify users to grant gated access.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-100">
                    <tr>
                      <th className="px-6 py-3">Name</th>
                      <th className="px-6 py-3">Role</th>
                      <th className="px-6 py-3">Verified</th>
                      <th className="px-6 py-3">Balance</th>
                      <th className="px-6 py-3">Swinger Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {users.map(u => (
                      <tr key={u.id} className="bg-white hover:bg-slate-50/50">
                        <td className="px-6 py-4 font-medium text-slate-900">
                          {u.name}
                          <div className="text-xs text-slate-500 font-normal">{u.id}</div>
                        </td>
                        <td className="px-6 py-4">
                          <Select 
                            value={u.role} 
                            onChange={(e) => handleRoleChange(u.id, e.target.value)}
                            className="h-8 py-1 text-xs w-32"
                          >
                            <option value="attendee">Attendee</option>
                            <option value="owner">Owner</option>
                            <option value="trainer">Trainer</option>
                            <option value="steward">Steward</option>
                            <option value="vendor">Vendor</option>
                            <option value="admin">Admin</option>
                          </Select>
                        </td>
                        <td className="px-6 py-4">
                          <Button 
                            variant={u.isVerified ? "default" : "outline"} 
                            size="sm" 
                            className="h-8 text-xs"
                            onClick={() => handleVerifyChange(u.id, !u.isVerified)}
                          >
                            {u.isVerified ? <><ShieldCheck className="w-3 h-3 mr-1"/> Verified</> : "Unverified"}
                          </Button>
                        </td>
                        <td className="px-6 py-4 font-bold text-slate-700">
                          {u.walletBalance}
                        </td>
                        <td className="px-6 py-4">
                          {u.role === 'owner' ? (
                            <Badge variant="outline" className={u.hasRedeemedSwinger ? "bg-amber-50 text-amber-700 border-amber-200" : "bg-slate-50"}>
                              {u.hasPickedUpSwinger 
                                ? (u.hasRedeemedSwinger ? 'Redeemed' : 'Active')
                                : 'None'}
                            </Badge>
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="credit">
          <Card className="border-slate-200 shadow-sm max-w-md">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100">
              <CardTitle>Credit Tokens</CardTitle>
              <CardDescription>Manually award tokens to a specific user.</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <form onSubmit={handleCredit} className="space-y-4">
                <div className="space-y-2">
                  <Label>Select User</Label>
                  <Select 
                    value={selectedUserId} 
                    onChange={(e) => setSelectedUserId(e.target.value)}
                    required
                  >
                    <option value="" disabled>Choose user...</option>
                    {users.map(u => (
                      <option key={u.id} value={u.id}>{u.name} ({u.walletBalance} tokens)</option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Amount</Label>
                  <Input 
                    type="number" 
                    min="1" 
                    value={creditAmount} 
                    onChange={(e) => setCreditAmount(e.target.value)} 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Reason</Label>
                  <Input 
                    type="text" 
                    value={creditReason} 
                    onChange={(e) => setCreditReason(e.target.value)} 
                    required 
                  />
                </div>
                <Button type="submit" className="w-full" disabled={!selectedUserId}>
                  Credit Tokens
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity">
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100">
              <CardTitle>Recent Check-ins</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {checkIns.length === 0 ? (
                <div className="p-8 text-center text-slate-500">No activity yet.</div>
              ) : (
                <ul className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
                  {checkIns.slice(0, 50).map(ci => {
                    const user = users.find(u => u.id === ci.userId)
                    const loc = locations.find(l => l.id === ci.locationId)
                    return (
                      <li key={ci.id} className="p-4 flex items-center justify-between hover:bg-slate-50">
                        <div>
                          <p className="font-medium text-slate-900">
                            {user?.name || 'Unknown'} scanned at {loc?.name || 'Unknown'}
                          </p>
                          <p className="text-xs text-slate-500">{formatDate(ci.timestamp)}</p>
                        </div>
                        <Badge variant={ci.success ? "secondary" : "destructive"}>
                          {ci.success ? "Success" : "Failed"}
                        </Badge>
                      </li>
                    )
                  })}
                </ul>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}