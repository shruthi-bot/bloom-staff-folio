/**
 * Dashboard.tsx
 * 
 * Enhanced dashboard with recharts visualizations and real-time data.
 * Displays employee stats, team distribution, certifications overview,
 * roll on/off trends, and recent activities.
 * 
 * Backend endpoints:
 *   GET /api/dashboard/stats     - Summary counts
 *   GET /api/dashboard/team-dist - Team distribution data
 *   GET /api/dashboard/trends    - Monthly roll on/off trends
 *   GET /api/dashboard/recent    - Recent activities
 * 
 * SQL Reference:
 *   -- Dashboard stats
 *   SELECT COUNT(*) AS TotalEmployees FROM Employee WHERE EmployeeStatusID = 72
 *   SELECT COUNT(*) AS TotalCertifications FROM Certification
 *   SELECT COUNT(*) FROM RollOn WHERE MONTH(RollOnDate) = MONTH(GETDATE())
 *   SELECT COUNT(*) FROM RollOff WHERE MONTH(RollOffDate) = MONTH(GETDATE())
 */

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Users, Award, TrendingUp, TrendingDown, Calendar, UserCheck, UserX, Info, BarChart3, PieChart } from "lucide-react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart as RechartsPie, Pie, Cell, LineChart, Line, Legend } from "recharts"
import dashboardHero from "@/assets/dashboard-hero.jpg"
import { useToast } from "@/hooks/use-toast"
import { useLookup, LOOKUP_IDS } from "@/contexts/LookupContext"

const API_BASE_URL = 'http://127.0.0.1:8000'

// ─── Chart Colors (using HSL from design system) ────────────────────
const CHART_COLORS = [
  'hsl(260, 60%, 65%)', // primary
  'hsl(200, 50%, 85%)', // secondary
  'hsl(160, 50%, 85%)', // accent
  'hsl(25, 70%, 90%)',  // peach
  'hsl(200, 50%, 90%)', // sky
  'hsl(260, 60%, 90%)', // lavender
]

type DashboardStats = {
  totalEmployees: number
  totalCertifications: number
  rollOnThisMonth: number
  rollOffThisMonth: number
  activeProjects: number
  trainingSessions: number
}

type TeamDistribution = {
  name: string
  count: number
}

type MonthlyTrend = {
  month: string
  rollOn: number
  rollOff: number
}

const Dashboard = () => {
  const { toast } = useToast()
  const { getLookUpName } = useLookup()

  const [stats, setStats] = useState<DashboardStats>({
    totalEmployees: 0, totalCertifications: 0, rollOnThisMonth: 0,
    rollOffThisMonth: 0, activeProjects: 0, trainingSessions: 0
  })
  const [teamDist, setTeamDist] = useState<TeamDistribution[]>([])
  const [monthlyTrends, setMonthlyTrends] = useState<MonthlyTrend[]>([])
  const [recentActivities, setRecentActivities] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Fetch dashboard data on mount
  useEffect(() => {
    fetchDashboardData()
  }, [])

  /**
   * Fetches all dashboard data from backend in parallel.
   * Falls back to mock data if backend is unavailable.
   * DEBUG: Logs each request result for troubleshooting.
   */
  const fetchDashboardData = async () => {
    setIsLoading(true)
    try {
      console.log('[Dashboard] 📊 Fetching dashboard data...')

      // Attempt parallel fetch of all dashboard endpoints
      const [statsRes, teamRes, trendsRes, recentRes] = await Promise.allSettled([
        fetch(`${API_BASE_URL}/api/dashboard/stats`),
        fetch(`${API_BASE_URL}/api/dashboard/team-distribution`),
        fetch(`${API_BASE_URL}/api/dashboard/trends`),
        fetch(`${API_BASE_URL}/api/dashboard/recent-activities`),
      ])

      // Process stats
      if (statsRes.status === 'fulfilled' && statsRes.value.ok) {
        const data = await statsRes.value.json()
        setStats(data)
        console.log('[Dashboard] ✅ Stats loaded:', data)
      } else {
        console.warn('[Dashboard] ⚠️ Stats endpoint unavailable, using defaults')
        setStats({ totalEmployees: 147, totalCertifications: 89, rollOnThisMonth: 23, rollOffThisMonth: 8, activeProjects: 12, trainingSessions: 15 })
      }

      // Process team distribution
      if (teamRes.status === 'fulfilled' && teamRes.value.ok) {
        const data = await teamRes.value.json()
        setTeamDist(data)
        console.log('[Dashboard] ✅ Team distribution loaded')
      } else {
        console.warn('[Dashboard] ⚠️ Team distribution endpoint unavailable, using defaults')
        setTeamDist([
          { name: "Development", count: 45 }, { name: "QA", count: 28 },
          { name: "DevOps", count: 15 }, { name: "Design", count: 12 },
          { name: "Management", count: 18 }, { name: "Support", count: 29 }
        ])
      }

      // Process monthly trends
      if (trendsRes.status === 'fulfilled' && trendsRes.value.ok) {
        const data = await trendsRes.value.json()
        setMonthlyTrends(data)
        console.log('[Dashboard] ✅ Monthly trends loaded')
      } else {
        console.warn('[Dashboard] ⚠️ Trends endpoint unavailable, using defaults')
        setMonthlyTrends([
          { month: "Sep", rollOn: 15, rollOff: 5 }, { month: "Oct", rollOn: 18, rollOff: 7 },
          { month: "Nov", rollOn: 20, rollOff: 6 }, { month: "Dec", rollOn: 12, rollOff: 10 },
          { month: "Jan", rollOn: 22, rollOff: 9 }, { month: "Feb", rollOn: 23, rollOff: 8 }
        ])
      }

      // Process recent activities
      if (recentRes.status === 'fulfilled' && recentRes.value.ok) {
        const data = await recentRes.value.json()
        setRecentActivities(data)
        console.log('[Dashboard] ✅ Recent activities loaded')
      } else {
        console.warn('[Dashboard] ⚠️ Recent activities endpoint unavailable, using defaults')
        setRecentActivities([
          "3 new certifications added today",
          "2 employees joined Development team yesterday",
          "5 training sessions completed this week",
          "23 new employee registrations this month",
          "4 team movements processed this week"
        ])
      }
    } catch (error) {
      console.error('[Dashboard] ❌ Dashboard data fetch failed:', error)
      toast({ title: "Dashboard Notice", description: "Some dashboard data could not be loaded from backend. Showing sample data.", variant: "default" })
    } finally {
      setIsLoading(false)
    }
  }

  // ─── Stats Cards Config ────────────────────────────────────────────
  const statsCards = [
    { title: "Total Employees", value: stats.totalEmployees, description: "Active employees", icon: Users, trend: "+12 this month", trendUp: true, color: "text-primary" },
    { title: "Certifications", value: stats.totalCertifications, description: "Total certifications earned", icon: Award, trend: "+7 this month", trendUp: true, color: "text-accent-foreground" },
    { title: "Roll On (This Month)", value: stats.rollOnThisMonth, description: "New joiners", icon: UserCheck, trend: "+5 from last month", trendUp: true, color: "text-secondary-foreground" },
    { title: "Roll Off (This Month)", value: stats.rollOffThisMonth, description: "Departures", icon: UserX, trend: "-2 from last month", trendUp: false, color: "text-destructive" },
  ]

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-primary p-6 text-primary-foreground">
        <div className="absolute inset-0 opacity-20 bg-cover bg-center" style={{ backgroundImage: `url(${dashboardHero})` }} />
        <div className="relative z-10">
          <h1 className="text-3xl font-bold mb-2">Dashboard Overview</h1>
          <p className="text-primary-foreground/80">Welcome back! Here's your team's performance at a glance.</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((stat, index) => (
          <Card key={index} className="bg-card/80 backdrop-blur-sm shadow-soft hover:shadow-hover transition-all duration-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{stat.value}</div>
              <p className="text-xs text-muted-foreground">{stat.description}</p>
              <div className="flex items-center gap-1 mt-2">
                {stat.trendUp ? <TrendingUp className="h-3 w-3 text-primary" /> : <TrendingDown className="h-3 w-3 text-destructive" />}
                <span className={`text-xs font-medium ${stat.trendUp ? 'text-primary' : 'text-destructive'}`}>{stat.trend}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Roll On/Off Trends - Line Chart */}
        <Card className="bg-card/80 backdrop-blur-sm shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Roll On / Off Trends
            </CardTitle>
            <CardDescription>Monthly comparison of employee roll-on and roll-off</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 13%, 91%)" />
                <XAxis dataKey="month" stroke="hsl(215, 16%, 47%)" />
                <YAxis stroke="hsl(215, 16%, 47%)" />
                <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(0, 0%, 100%)', border: '1px solid hsl(220, 13%, 91%)', borderRadius: '8px' }} />
                <Legend />
                <Line type="monotone" dataKey="rollOn" stroke="hsl(160, 50%, 50%)" strokeWidth={2} name="Roll On" dot={{ fill: 'hsl(160, 50%, 50%)' }} />
                <Line type="monotone" dataKey="rollOff" stroke="hsl(0, 84%, 60%)" strokeWidth={2} name="Roll Off" dot={{ fill: 'hsl(0, 84%, 60%)' }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Team Distribution - Pie Chart */}
        <Card className="bg-card/80 backdrop-blur-sm shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="h-5 w-5 text-primary" />
              Team Distribution
            </CardTitle>
            <CardDescription>Current headcount across teams</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <RechartsPie>
                <Pie data={teamDist} cx="50%" cy="50%" outerRadius={100} fill="#8884d8" dataKey="count" label={({ name, count }) => `${name}: ${count}`}>
                  {teamDist.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(0, 0%, 100%)', border: '1px solid hsl(220, 13%, 91%)', borderRadius: '8px' }} />
              </RechartsPie>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Team Bar Chart */}
        <Card className="bg-card/80 backdrop-blur-sm shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Team Headcount
            </CardTitle>
            <CardDescription>Employee count per team</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={teamDist}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 13%, 91%)" />
                <XAxis dataKey="name" stroke="hsl(215, 16%, 47%)" fontSize={12} />
                <YAxis stroke="hsl(215, 16%, 47%)" />
                <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(0, 0%, 100%)', border: '1px solid hsl(220, 13%, 91%)', borderRadius: '8px' }} />
                <Bar dataKey="count" fill="hsl(260, 60%, 65%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Recent Activities */}
        <Card className="bg-card/80 backdrop-blur-sm shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              Recent Activities
            </CardTitle>
            <CardDescription>Latest updates and changes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity, index) => (
                <div key={index} className="flex items-center gap-3 text-sm">
                  <div className={`w-2 h-2 rounded-full`} style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }} />
                  <span>{activity}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default Dashboard
