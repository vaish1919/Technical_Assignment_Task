import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

const studentLoginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

type StudentLoginForm = z.infer<typeof studentLoginSchema>;

export default function Landing() {
  const [showStudentLogin, setShowStudentLogin] = useState(false);
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const form = useForm<StudentLoginForm>({
    resolver: zodResolver(studentLoginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const studentLoginMutation = useMutation({
    mutationFn: async (data: StudentLoginForm) => {
      const response = await apiRequest("POST", "/api/student/login", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Logged in successfully!",
      });
      navigate("/student");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onStudentLogin = (data: StudentLoginForm) => {
    studentLoginMutation.mutate(data);
  };

  if (showStudentLogin) {
    return (
      <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50">
        <div className="max-w-md w-full space-y-8">
          <Card>
            <CardContent className="p-8">
              <div className="text-center mb-8">
                <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-graduation-cap text-3xl text-emerald-600"></i>
                </div>
                <h2 className="text-3xl font-bold text-slate-900">Student Login</h2>
                <p className="text-slate-600 mt-2">Sign in to your student account</p>
              </div>
              
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onStudentLogin)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="username"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Username</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <i className="fas fa-user text-slate-400"></i>
                            </div>
                            <Input
                              {...field}
                              className="pl-10"
                              placeholder="Enter your username"
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Password</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <i className="fas fa-lock text-slate-400"></i>
                            </div>
                            <Input
                              {...field}
                              type="password"
                              className="pl-10"
                              placeholder="Enter your password"
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="flex items-center">
                    <Checkbox id="remember-student" />
                    <label htmlFor="remember-student" className="ml-2 block text-sm text-slate-700">Remember me</label>
                  </div>
                  
                  <Button 
                    type="submit" 
                    className="w-full bg-emerald-600 hover:bg-emerald-700"
                    disabled={studentLoginMutation.isPending}
                  >
                    {studentLoginMutation.isPending ? "Signing In..." : "Sign In"}
                  </Button>
                </form>
              </Form>
              
              <div className="text-center mt-6">
                <Button 
                  variant="ghost" 
                  onClick={() => setShowStudentLogin(false)}
                  className="text-sm text-slate-600 hover:text-emerald-600"
                >
                  <i className="fas fa-arrow-left mr-1"></i> Back to Home
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-blue-600">EduManage</h1>
            </div>
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-4">
                <Button variant="ghost" className="text-slate-700 hover:text-blue-600">Home</Button>
                <Button variant="ghost" onClick={() => window.location.href = '/api/login'} className="text-slate-700 hover:text-blue-600">Admin</Button>
                <Button variant="ghost" onClick={() => setShowStudentLogin(true)} className="text-slate-700 hover:text-blue-600">Student</Button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-slate-900 mb-4">Welcome to EduManage</h1>
          <p className="text-xl text-slate-600 mb-8 max-w-2xl mx-auto">A comprehensive student management system designed for educational institutions to streamline administration and enhance student experience.</p>
          
          {/* Role Selection Cards */}
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mt-12">
            {/* Admin Card */}
            <Card className="cursor-pointer hover:shadow-xl transition-shadow" onClick={() => window.location.href = '/api/login'}>
              <CardContent className="p-8 text-center">
                <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <i className="fas fa-user-tie text-3xl text-blue-600"></i>
                </div>
                <h3 className="text-2xl font-semibold text-slate-900 mb-4">Administrator</h3>
                <p className="text-slate-600 mb-6">Manage student registrations, permissions, and view comprehensive data analytics.</p>
                <ul className="text-sm text-slate-500 space-y-2 mb-6">
                  <li className="flex items-center justify-center"><i className="fas fa-check text-emerald-600 mr-2"></i>Student Registration Management</li>
                  <li className="flex items-center justify-center"><i className="fas fa-check text-emerald-600 mr-2"></i>Permission Control</li>
                  <li className="flex items-center justify-center"><i className="fas fa-check text-emerald-600 mr-2"></i>Data Analytics</li>
                </ul>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  Admin Login
                </Button>
              </CardContent>
            </Card>

            {/* Student Card */}
            <Card className="cursor-pointer hover:shadow-xl transition-shadow" onClick={() => setShowStudentLogin(true)}>
              <CardContent className="p-8 text-center">
                <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <i className="fas fa-graduation-cap text-3xl text-emerald-600"></i>
                </div>
                <h3 className="text-2xl font-semibold text-slate-900 mb-4">Student</h3>
                <p className="text-slate-600 mb-6">Access your profile, update personal information, and manage your academic details.</p>
                <ul className="text-sm text-slate-500 space-y-2 mb-6">
                  <li className="flex items-center justify-center"><i className="fas fa-check text-emerald-600 mr-2"></i>Profile Management</li>
                  <li className="flex items-center justify-center"><i className="fas fa-check text-emerald-600 mr-2"></i>Personal Information</li>
                  <li className="flex items-center justify-center"><i className="fas fa-check text-emerald-600 mr-2"></i>Account Settings</li>
                </ul>
                <Button className="bg-emerald-600 hover:bg-emerald-700">
                  Student Login
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Features Section */}
        <Card className="p-8 mb-12">
          <h2 className="text-3xl font-bold text-center text-slate-900 mb-12">Key Features</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-shield-alt text-2xl text-blue-600"></i>
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">Secure Authentication</h3>
              <p className="text-slate-600">Advanced security measures with role-based access control.</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-mobile-alt text-2xl text-emerald-600"></i>
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">Mobile Responsive</h3>
              <p className="text-slate-600">Optimized for all devices and screen sizes.</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-chart-bar text-2xl text-purple-600"></i>
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">Analytics Dashboard</h3>
              <p className="text-slate-600">Comprehensive reporting and data visualization.</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
