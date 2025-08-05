
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Download } from 'lucide-react';


export default function ResponsesPage({ params }: { params: { id: string }}) {

  return (
    <main className="min-h-screen bg-background p-4 sm:p-6 md:p-8">
        <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Survey Responses</h1>
                <Button>
                    <Download className="mr-2" />
                    Download CSV
                </Button>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Responses for: 'Survey Title'</CardTitle>
                    <CardDescription>A list of all responses for this survey.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="text-center py-12">
                        <p>No responses yet.</p>
                    </div>
                </CardContent>
            </Card>
        </div>
    </main>
  );
}
