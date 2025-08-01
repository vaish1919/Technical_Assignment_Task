import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import type { User } from "@shared/schema";

export default function Home() {
  const { user } = useAuth() as { user: User | undefined };
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-blue-600">EduManage</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-slate-700">Welcome, {user?.firstName || user?.email}</span>
              <Button variant="ghost" onClick={() => window.location.href = '/api/logout'}>
                <i className="fas fa-sign-out-alt mr-2"></i>
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-slate-900 mb-4">Admin Dashboard</h1>
          <p className="text-xl text-slate-600 mb-8">Manage your student management system</p>
          
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Admin Dashboard Card */}
            <Card className="cursor-pointer hover:shadow-xl transition-shadow" onClick={() => navigate('/admin')}>
              <CardContent className="p-8 text-center">
                <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <i className="fas fa-users text-3xl text-blue-600"></i>
                </div>
                <h3 className="text-2xl font-semibold text-slate-900 mb-4">Student Management</h3>
                <p className="text-slate-600 mb-6">View, add, edit, and manage all students in the system.</p>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  Go to Dashboard
                </Button>
              </CardContent>
            </Card>

            {/* Add Student Card */}
            <Card className="cursor-pointer hover:shadow-xl transition-shadow" onClick={() => navigate('/admin/students/new')}>
              <CardContent className="p-8 text-center">
                <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <i className="fas fa-user-plus text-3xl text-emerald-600"></i>
                </div>
                <h3 className="text-2xl font-semibold text-slate-900 mb-4">Add New Student</h3>
                <p className="text-slate-600 mb-6">Register a new student with complete profile information.</p>
                <Button className="bg-emerald-600 hover:bg-emerald-700">
                  Add Student
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
