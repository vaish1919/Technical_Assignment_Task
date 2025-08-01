import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Student } from "@shared/schema";

export default function StudentDashboard() {
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const { data: student, isLoading } = useQuery<Student>({
    queryKey: ["/api/student/profile"],
    retry: false,
  });

  // Check if student is logged in
  useEffect(() => {
    if (!isLoading && !student) {
      toast({
        title: "Unauthorized",
        description: "Please log in to access your profile.",
        variant: "destructive",
      });
      setTimeout(() => {
        navigate("/");
      }, 1000);
    }
  }, [student, isLoading, toast, navigate]);

  const handleLogout = async () => {
    try {
      await fetch('/api/student/logout', {
        method: 'POST',
        credentials: 'include',
      });
      toast({
        title: "Success",
        description: "Logged out successfully",
      });
      navigate("/");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to logout",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!student) {
    return <div>Please log in</div>;
  }

  const memberSince = new Date(student.createdAt).toLocaleDateString('en-US', { 
    month: 'short', 
    year: 'numeric' 
  });

  const lastLogin = new Date().toLocaleDateString('en-US', { 
    weekday: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });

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
              <Button onClick={() => navigate('/')} variant="ghost">
                <i className="fas fa-home mr-2"></i>
                Home
              </Button>
              <Button onClick={handleLogout} variant="ghost">
                <i className="fas fa-sign-out-alt mr-2"></i>
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Student Header */}
        <Card className="p-6 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center">
              <Avatar className="h-16 w-16">
                <AvatarImage src={student.profilePhotoUrl} />
                <AvatarFallback>{student.name.split(' ').map((n: string) => n[0]).join('')}</AvatarFallback>
              </Avatar>
              <div className="ml-4">
                <h1 className="text-2xl font-bold text-slate-900">{student.name}</h1>
                <p className="text-slate-600">@{student.username}</p>
              </div>
            </div>
            <div className="mt-4 sm:mt-0 flex items-center space-x-4">
              <Button 
                onClick={() => navigate('/student/profile/edit')}
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                <i className="fas fa-edit mr-2"></i>Edit Profile
              </Button>
            </div>
          </div>
        </Card>

        {/* Profile Information */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Personal Information Card */}
          <div className="lg:col-span-2">
            <Card>
              <CardContent className="p-6">
                <h2 className="text-xl font-semibold text-slate-900 mb-6">Personal Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-600 mb-1">Full Name</label>
                    <p className="text-slate-900">{student.name}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-600 mb-1">Gender</label>
                    <p className="text-slate-900 capitalize">{student.gender}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-600 mb-1">Email Address</label>
                    <p className="text-slate-900">{student.email}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-600 mb-1">Mobile Number</label>
                    <p className="text-slate-900">{student.mobile}</p>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-slate-600 mb-1">Address</label>
                    <p className="text-slate-900">{student.address}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Account Status & Quick Stats */}
          <div className="space-y-6">
            {/* Account Status */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Account Status</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Status</span>
                    <Badge variant={student.isActive ? "default" : "secondary"} className={student.isActive ? "bg-emerald-100 text-emerald-800" : "bg-yellow-100 text-yellow-800"}>
                      {student.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Member Since</span>
                    <span className="text-sm text-slate-900">{memberSince}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Last Login</span>
                    <span className="text-sm text-slate-900">{lastLogin}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start text-left"
                    onClick={() => navigate('/student/profile/edit')}
                  >
                    <i className="fas fa-edit text-emerald-600 mr-3"></i>
                    Edit Profile Information
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start text-left"
                    onClick={() => {
                      toast({
                        title: "Info",
                        description: "Password change form would open",
                      });
                    }}
                  >
                    <i className="fas fa-key text-emerald-600 mr-3"></i>
                    Change Password
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start text-left"
                    onClick={() => {
                      toast({
                        title: "Success",
                        description: "Profile PDF download started",
                      });
                    }}
                  >
                    <i className="fas fa-download text-emerald-600 mr-3"></i>
                    Download Profile PDF
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
