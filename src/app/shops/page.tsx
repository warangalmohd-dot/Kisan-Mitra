import Link from 'next/link';
import { ArrowLeft, MapPin, Phone, Star, Store, Navigation } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function ShopsPage() {
  const dummyShops = [
    { 
      id: 1, 
      name: 'Kisan Seva Kendra', 
      distance: '0.8 km', 
      rating: 4.8, 
      address: 'Main Market, Road No. 4', 
      open: true 
    },
    { 
      id: 2, 
      name: 'Modern Agro Chemicals', 
      distance: '1.5 km', 
      rating: 4.5, 
      address: 'Near Old Bus Stand', 
      open: true 
    },
    { 
      id: 3, 
      name: 'Jai Kisan Fertilizers', 
      distance: '3.2 km', 
      rating: 4.2, 
      address: 'Village Bypass Road', 
      open: false 
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b p-4 flex items-center gap-3">
        <Link href="/">
          <Button variant="ghost" size="icon" className="rounded-full">
            <ArrowLeft className="h-6 w-6" />
          </Button>
        </Link>
        <h1 className="text-xl font-bold">Nearby Pesticide Shops</h1>
      </header>

      <main className="p-4 max-w-2xl mx-auto space-y-6">
        <Card className="bg-primary/5 border-primary/20 p-4 rounded-2xl flex items-center gap-4">
          <div className="bg-primary/10 p-3 rounded-full">
            <MapPin className="text-primary h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase text-muted-foreground">Your Location</p>
            <p className="font-medium">Near Agriculture University, AP</p>
          </div>
        </Card>

        <div className="space-y-4">
          {dummyShops.map((shop) => (
            <Card key={shop.id} className="rounded-3xl border-primary/10 bg-white overflow-hidden hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-primary flex items-center gap-2">
                      <Store className="h-5 w-5" />
                      {shop.name}
                    </h3>
                    <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                      <MapPin className="h-3 w-3" />
                      {shop.address}
                    </p>
                  </div>
                  <Badge variant={shop.open ? 'default' : 'secondary'} className="rounded-full">
                    {shop.open ? 'OPEN' : 'CLOSED'}
                  </Badge>
                </div>

                <div className="flex items-center gap-6 mb-6">
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-muted-foreground uppercase">Distance</span>
                    <span className="font-bold">{shop.distance}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-muted-foreground uppercase">Rating</span>
                    <span className="font-bold flex items-center gap-1">
                      {shop.rating} <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Button className="rounded-2xl h-12 gap-2 bg-primary font-bold">
                    <Navigation className="h-5 w-5" />
                    Get Directions
                  </Button>
                  <Button variant="outline" className="rounded-2xl h-12 gap-2 border-primary/20 text-primary font-bold">
                    <Phone className="h-5 w-5" />
                    Call Now
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}
