import { Search, Sparkles, MapPin, Package, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { aiService, MatchProfile } from "@/api/ai";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

export default function Marketplace() {
  const [showMatchDialog, setShowMatchDialog] = useState(false);
  const [matches, setMatches] = useState<MatchProfile[]>([]);
  const [isMatching, setIsMatching] = useState(false);

  // Filter States
  const [selectedMillet, setSelectedMillet] = useState("all-millets");
  const [selectedLocation, setSelectedLocation] = useState("");

  // Fetch products from Supabase
  const { data: products = [], isLoading } = useQuery({
    queryKey: ["marketplace-products"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching marketplace products:", error);
        throw error;
      }
      return data || [];
    },
  });

  const handleMatch = async () => {
    setIsMatching(true);
    try {
      // Use selected filters or defaults
      const millet = selectedMillet === "all-millets" ? "Pearl Millet" : selectedMillet;
      const location = selectedLocation || "India";

      const results = await aiService.getMatches("buyer", millet, 100, location);
      setMatches(results);
      setShowMatchDialog(true);
    } catch (error) {
      console.error(error);
      alert("Failed to find matches");
    } finally {
      setIsMatching(false);
    }
  };

  const formatMilletType = (type: string) => {
    return type
      .replace(/_/g, " ")
      .replace(/\b\w/g, (l) => l.toUpperCase());
  };

  const getProductImage = (product: any) => {
    if (product.images && Array.isArray(product.images) && product.images.length > 0) {
      return product.images[0];
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-header py-12 px-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold text-white mb-3">
            Millet Marketplace
          </h1>
          <p className="text-white text-lg mb-6">
            Connect with quality millet suppliers across India
          </p>

          {/* Search Bar */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Search for millets, products..."
              className="pl-10 h-12 bg-white"
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
            />
          </div>
          <Button
            onClick={handleMatch}
            disabled={isMatching}
            className="bg-brand-purple hover:bg-brand-purple/90 text-white px-6 h-12"
          >
            {isMatching ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <Sparkles className="w-5 h-5 mr-2" />}
            AI Smart Matching
          </Button>
        </div>
      </div>


      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-8 py-8">
        {/* Filters */}
        <Card className="p-6 mb-8">
          <div className="flex items-center gap-3 mb-4">
            <svg
              className="w-5 h-5 text-brand-orange"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z" />
            </svg>
            <h3 className="font-bold text-lg">Filters</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Select value={selectedMillet} onValueChange={setSelectedMillet}>
              <SelectTrigger>
                <SelectValue placeholder="All Millets" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all-millets">All Millets</SelectItem>
                <SelectItem value="Foxtail Millet">Foxtail Millet</SelectItem>
                <SelectItem value="Finger Millet">Finger Millet (Ragi)</SelectItem>
                <SelectItem value="Pearl Millet">Pearl Millet (Bajra)</SelectItem>
              </SelectContent>
            </Select>

            <Select defaultValue="all-forms">
              <SelectTrigger>
                <SelectValue placeholder="All Forms" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all-forms">All Forms</SelectItem>
                <SelectItem value="raw">Raw</SelectItem>
                <SelectItem value="flour">Flour</SelectItem>
              </SelectContent>
            </Select>

            <Select defaultValue="latest">
              <SelectTrigger>
                <SelectValue placeholder="Latest" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="latest">Latest</SelectItem>
                <SelectItem value="price-low">Price: Low to High</SelectItem>
                <SelectItem value="price-high">Price: High to Low</SelectItem>
              </SelectContent>
            </Select>

            <Button variant="outline">Clear Filters</Button>
          </div>
        </Card>

        {/* Products Count */}
        <p className="text-muted-foreground mb-6">
          {products.length} products found
        </p>

        {/* Product Grid */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-brand-green" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {products.map((product: any) => (
              <Card
                key={product.id}
                className="overflow-hidden hover:shadow-lg transition-shadow"
              >
                {/* Product Image */}
                <div className="relative h-48 bg-muted">
                  {getProductImage(product) ? (
                    <img
                      src={getProductImage(product)}
                      alt={product.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-100">
                      <Package className="w-16 h-16 text-gray-300" />
                    </div>
                  )}

                  {/* Badges */}
                  <div className="absolute top-3 right-3 flex flex-wrap gap-2 justify-end">
                    {product.organic_certified && (
                      <Badge className="bg-brand-green text-white">Organic</Badge>
                    )}
                    <Badge className="bg-brand-orange text-white">
                      {product.quality_grade ? product.quality_grade.replace(/_/g, " ").toUpperCase() : "STANDARD"}
                    </Badge>
                  </div>
                </div>

                {/* Product Info */}
                <div className="p-4">
                  <p className="text-xs text-muted-foreground mb-1">
                    {formatMilletType(product.millet_type)}
                  </p>
                  <h3 className="font-bold text-lg mb-3">{product.title}</h3>

                  {product.description && (
                    <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                      {product.description}
                    </p>
                  )}

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="w-4 h-4" />
                      <span>{product.location_district}, {product.location_state}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Package className="w-4 h-4" />
                      <span>{product.available_quantity_kg} kg available</span>
                    </div>
                    {product.moisture_content && (
                      <div className="text-xs text-muted-foreground bg-muted/50 p-2 rounded">
                        <span className="font-semibold">Moisture: </span>
                        {product.moisture_content}%
                      </div>
                    )}
                  </div>

                  <div className="mb-4">
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-bold text-brand-green">
                        ₹{product.price_per_kg}
                      </span>
                      <span className="text-sm text-muted-foreground">/kg</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Min order: {product.minimum_order_kg} kg
                    </p>
                  </div>

                  <Button className="w-full bg-gradient-orange-green text-white hover:opacity-90">
                    View Details
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Dialog open={showMatchDialog} onOpenChange={setShowMatchDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>AI Smart Matches</DialogTitle>
            <DialogDescription>
              We found these farmers matching your requirements ({selectedMillet === "all-millets" ? "Any Millet" : selectedMillet} in {selectedLocation || "India"}).
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            {matches.length === 0 ? (
              <p>No matches found.</p>
            ) : (
              matches.map((match) => (
                <Card key={match.id} className="p-4 flex justify-between items-center">
                  <div>
                    <h3 className="font-bold text-lg">{match.name}</h3>
                    <p className="text-sm text-muted-foreground">{match.type} • {match.location}</p>
                    <div className="mt-2 flex gap-2">
                      <Badge variant="secondary">{match.millet_type}</Badge>
                      <Badge variant="outline">{match.quantity} kg</Badge>
                    </div>
                  </div>
                  <Button size="sm" className="bg-green-600 hover:bg-green-700">Connect</Button>
                </Card>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div >
  );
}
