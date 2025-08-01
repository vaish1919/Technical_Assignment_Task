import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { updateStudentSchema, type Student } from "@shared/schema";
import { z } from "zod";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const profileUpdateSchema = updateStudentSchema.extend({
  currentPassword: z.string().optional(),
  newPassword: z.string().optional(),
});

type ProfileUpdateForm = z.infer<typeof profileUpdateSchema>;

export default function ProfileEdit() {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const [profilePreview, setProfilePreview] = useState<string | null>(null);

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

  const form = useForm<ProfileUpdateForm>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: {
      name: "",
      email: "",
      gender: "",
      mobile: "",
      address: "",
      currentPassword: "",
      newPassword: "",
    },
  });

  // Set form values when student data is loaded
  useEffect(() => {
    if (student) {
      form.reset({
        name: student.name,
        email: student.email,
        gender: student.gender,
        mobile: student.mobile,
        address: student.address,
        currentPassword: "",
        newPassword: "",
      });
      setProfilePreview(student.profilePhotoUrl);
    }
  }, [student, form]);

  const updateMutation = useMutation({
    mutationFn: async (data: ProfileUpdateForm & { profilePhoto?: File }) => {
      const formData = new FormData();
      
      // Append all form fields except empty passwords
      Object.entries(data).forEach(([key, value]) => {
        if (key !== 'profilePhoto' && value !== undefined && value !== '') {
          // Only include password if both current and new are provided
          if (key === 'password' && data.newPassword && data.currentPassword) {
            formData.append(key, data.newPassword);
          } else if (key !== 'currentPassword' && key !== 'newPassword' && key !== 'password') {
            formData.append(key, value.toString());
          }
        }
      });

      // Handle password change
      if (data.newPassword && data.currentPassword) {
        formData.append('password', data.newPassword);
      }

      // Append profile photo if exists
      if (data.profilePhoto) {
        formData.append('profilePhoto', data.profilePhoto);
      }

      const response = await fetch('/api/student/profile', {
        method: 'PUT',
        body: formData,
        credentials: 'include',
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`${response.status}: ${errorText}`);
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/student/profile"] });
      toast({
        title: "Success",
        description: "Profile updated successfully!",
      });
      navigate('/student');
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ProfileUpdateForm) => {
    const profilePhotoInput = document.getElementById('profile-photo-edit') as HTMLInputElement;
    const profilePhoto = profilePhotoInput?.files?.[0];
    
    updateMutation.mutate({
      ...data,
      profilePhoto,
    });
  };

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setProfilePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!student) {
    return <div>Please log in</div>;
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
            <div className="flex items-center space-x-4">
              <Button onClick={() => navigate('/student')} variant="ghost">
                <i className="fas fa-arrow-left mr-2"></i>
                Back to Dashboard
              </Button>
              <Button onClick={() => navigate('/')} variant="ghost">
                <i className="fas fa-home mr-2"></i>
                Home
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardContent className="p-8">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-slate-900 mb-4">Edit Profile</h1>
              <p className="text-slate-600">Update your personal information</p>
            </div>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                {/* Profile Photo Update */}
                <div className="text-center">
                  <div className="mb-4">
                    <div className="w-32 h-32 mx-auto bg-slate-100 rounded-full flex items-center justify-center overflow-hidden">
                      {profilePreview ? (
                        <img src={profilePreview} className="w-full h-full object-cover" alt="Profile preview" />
                      ) : (
                        <Avatar className="w-full h-full">
                          <AvatarImage src={student.profilePhotoUrl} />
                          <AvatarFallback className="text-4xl">{student.name.split(' ').map((n: string) => n[0]).join('')}</AvatarFallback>
                        </Avatar>
                      )}
                    </div>
                  </div>
                  <div className="flex justify-center">
                    <label className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 cursor-pointer transition-colors">
                      <i className="fas fa-camera mr-2"></i>Change Photo
                      <input 
                        id="profile-photo-edit"
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={handlePhotoChange}
                      />
                    </label>
                  </div>
                </div>
                
                {/* Personal Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name *</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Enter full name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="gender"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Gender *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select Gender" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="male">Male</SelectItem>
                            <SelectItem value="female">Female</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Gmail Address *</FormLabel>
                        <FormControl>
                          <Input {...field} type="email" placeholder="student@gmail.com" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="mobile"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Mobile Number *</FormLabel>
                        <FormControl>
                          <Input {...field} type="tel" placeholder="+1 (555) 123-4567" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                {/* Address */}
                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Address *</FormLabel>
                      <FormControl>
                        <Textarea {...field} rows={3} placeholder="Enter complete address" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                {/* Change Password Section */}
                <div className="border-t border-slate-200 pt-8">
                  <h3 className="text-lg font-medium text-slate-900 mb-4">Change Password (Optional)</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="currentPassword"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Current Password</FormLabel>
                          <FormControl>
                            <Input {...field} type="password" placeholder="Enter current password" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="newPassword"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>New Password</FormLabel>
                          <FormControl>
                            <Input {...field} type="password" placeholder="Enter new password" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
                
                {/* Submit Buttons */}
                <div className="flex justify-end space-x-4">
                  <Button 
                    type="button" 
                    variant="outline"
                    onClick={() => navigate('/student')}
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    className="bg-emerald-600 hover:bg-emerald-700"
                    disabled={updateMutation.isPending}
                  >
                    <i className="fas fa-save mr-2"></i>
                    {updateMutation.isPending ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
