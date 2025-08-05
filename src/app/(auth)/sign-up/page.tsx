
'use client'

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { app } from "@/lib/firebase"
import { createUserWithEmailAndPassword, getAuth } from "firebase/auth"
import { Loader2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"

export default function SignUpPage() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const router = useRouter()
    const { toast } = useToast()

    const handleSignUp = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!app) {
            toast({
                title: 'Error',
                description: 'Firebase is not configured. Please check your environment variables.',
                variant: 'destructive'
            });
            return;
        }
        setIsLoading(true)
        try {
            const auth = getAuth(app)
            await createUserWithEmailAndPassword(auth, email, password)
            const idToken = await auth.currentUser?.getIdToken(true)

            if (!idToken) {
              throw new Error("Couldn't get ID token");
            }
            
            await fetch('/api/auth/sign-in', {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${idToken}`
                }
            })

            router.push('/')
        } catch (error: any) {
            console.error(error)
            toast({
                title: 'Error',
                description: error.message || 'There was an issue creating your account.',
                variant: 'destructive'
            })
        } finally {
            setIsLoading(false)
        }
    }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle className="text-2xl">Sign Up</CardTitle>
        <CardDescription>
          Enter your information to create an account.
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSignUp}>
        <CardContent className="grid gap-4">
            <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" placeholder="m@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} disabled={isLoading} />
            </div>
            <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} disabled={isLoading}/>
            </div>
        </CardContent>
        <CardFooter className="flex-col">
            <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading && <Loader2 className="animate-spin" />}
                {isLoading ? 'Signing up...' : 'Sign up'}
            </Button>
            <div className="mt-4 text-center text-sm">
            Already have an account?{" "}
            <Link href="/sign-in" className="underline">
              Sign in
            </Link>
          </div>
        </CardFooter>
      </form>
    </Card>
  )
}
