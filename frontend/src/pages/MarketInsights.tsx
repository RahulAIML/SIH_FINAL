import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TrendingUp, BarChart3, Loader2, Sparkles } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { aiService } from "@/api/ai";

// Types
interface MarketPrice {
    date: string;
    millet_type: string;
    price_per_quintal: number;
    market_name: string;
}

interface Product {
    id: string;
    millet_type: string;
}

interface Prediction {
    millet_type: string;
    current_price: number;
    predicted_price_30days: number;
    predicted_price_60days: number;
    predicted_price_90days: number;
    trend: string;
    reasoning?: string;
}

interface MarketAnalysis {
    overall_trend: string;
    key_factors: string[];
    farmer_recommendations: string[];
    buyer_recommendations: string[];
}

interface PredictionResult {
    predictions: Prediction[];
    market_analysis: MarketAnalysis;
}

export default function MarketInsights() {
    const [selectedMillet, setSelectedMillet] = useState<string>("all");
    const [isGeneratingPrediction, setIsGeneratingPrediction] = useState<boolean>(false);
    const [prediction, setPrediction] = useState<PredictionResult | null>(null);

    // Fetch real market trends
    const { data: marketPrices = [], isLoading: isLoadingPrices } = useQuery<MarketPrice[]>({
        queryKey: ["market-prices", selectedMillet],
        queryFn: async () => {
            const milletToFetch = selectedMillet === "all" ? "Pearl Millet" : selectedMillet.replace(/_/g, " ");
            const trends = await aiService.getMarketTrends(milletToFetch);
            return trends.map(t => ({
                date: t.date,
                millet_type: milletToFetch,
                price_per_quintal: t.price_per_quintal,
                market_name: t.market_name
            }));
        },
    });

    const { data: products = [] } = useQuery<Product[]>({
        queryKey: ["all-products"],
        queryFn: async () => [
            { id: "p1", millet_type: "foxtail_millet" },
            { id: "p2", millet_type: "pearl_millet" },
            { id: "p3", millet_type: "finger_millet" },
            { id: "p4", millet_type: "little_millet" },
        ],
    });

    const generatePricePrediction = async () => {
        setIsGeneratingPrediction(true);

        try {
            const milletsToFetch = selectedMillet === "all"
                ? ["foxtail_millet", "pearl_millet", "finger_millet", "little_millet"]
                : [selectedMillet];

            const predictions = await Promise.all(milletsToFetch.map(async (millet) => {
                // Default location to "India" or a specific market for now
                const response = await aiService.checkPrice(millet.replace("_", " "), "Standard", "Jaipur");

                // Simple projection logic based on AI recommendation
                const current = response.market_price;
                const recommended = response.recommended_price;
                const trend = recommended > current ? "upward" : "stable";

                return {
                    millet_type: millet,
                    current_price: current,
                    predicted_price_30days: Math.round(current * 1.02),
                    predicted_price_60days: Math.round(current * 1.05),
                    predicted_price_90days: Math.round(current * 1.08),
                    trend: trend,
                    reasoning: response.reasoning
                };
            }));

            const result: PredictionResult = {
                predictions: predictions,
                market_analysis: {
                    overall_trend: predictions[0].reasoning || "Market is showing positive signs.",
                    key_factors: ["Seasonal demand", "Weather conditions", "Supply chain efficiency"],
                    farmer_recommendations: ["Monitor daily prices", "Store in dry conditions"],
                    buyer_recommendations: ["Buy in bulk during harvest", "Check quality before purchase"],
                },
            };

            setPrediction(result);
        } catch (err) {
            console.error("Error generating prediction:", err);
            alert("Error generating prediction. Please try again.");
        } finally {
            setIsGeneratingPrediction(false);
        }
    };

    const filteredPrices = marketPrices;

    const chartData = filteredPrices.slice(0, 30).reverse().map(p => ({
        date: new Date(p.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        price: p.price_per_quintal,
    }));

    const avgPrice = filteredPrices.length > 0
        ? (filteredPrices.reduce((sum, p) => sum + p.price_per_quintal, 0) / filteredPrices.length).toFixed(2)
        : 0;

    return (
        <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-green-50 p-4 md:p-8">
            <div className="max-w-7xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Market Insights & Price Predictions</h1>
                    <p className="text-gray-600">AI-powered market analysis and price forecasting</p>
                </div>

                {/* Controls */}
                <Card className="mb-8 shadow-lg">
                    <CardContent className="p-6 flex flex-col md:flex-row gap-4 items-end">
                        <div className="flex-1">
                            <label className="block text-sm font-medium mb-2">Select Millet Type</label>
                            <Select value={selectedMillet} onValueChange={setSelectedMillet}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Millets</SelectItem>
                                    <SelectItem value="foxtail_millet">Foxtail Millet</SelectItem>
                                    <SelectItem value="pearl_millet">Pearl Millet</SelectItem>
                                    <SelectItem value="finger_millet">Finger Millet</SelectItem>
                                    <SelectItem value="little_millet">Little Millet</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <Button
                            onClick={generatePricePrediction}
                            disabled={isGeneratingPrediction}
                            className="bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700"
                        >
                            {isGeneratingPrediction ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Analyzing...
                                </>
                            ) : (
                                <>
                                    <Sparkles className="w-4 h-4 mr-2" /> Generate AI Prediction
                                </>
                            )}
                        </Button>
                    </CardContent>
                </Card>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <Card>
                        <CardContent className="p-6 flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600 mb-1">Average Price</p>
                                <p className="text-2xl font-bold">₹{avgPrice}</p>
                                <p className="text-xs text-gray-500">per quintal</p>
                            </div>
                            <BarChart3 className="w-10 h-10 text-blue-500" />
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-6 flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600 mb-1">Market Trend</p>
                                <p className="text-2xl font-bold text-green-600">Upward</p>
                                <p className="text-xs text-gray-500">+8.5% this month</p>
                            </div>
                            <TrendingUp className="w-10 h-10 text-green-500" />
                        </CardContent>
                    </Card>
                </div>

                {/* Price Chart */}
                <Card className="mb-8 shadow-lg">
                    <CardHeader>
                        <CardTitle>Price Trends (Last 30 Days) - {selectedMillet === "all" ? "Pearl Millet (Default)" : selectedMillet.replace(/_/g, " ")}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {isLoadingPrices ? (
                            <div className="flex justify-center items-center h-[350px]">
                                <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
                            </div>
                        ) : (
                            <ResponsiveContainer width="100%" height={350}>
                                <LineChart data={chartData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="date" />
                                    <YAxis domain={['auto', 'auto']} />
                                    <Tooltip />
                                    <Legend />
                                    <Line type="monotone" dataKey="price" stroke="#f59e0b" strokeWidth={2} name="Price (₹/quintal)" />
                                </LineChart>
                            </ResponsiveContainer>
                        )}
                    </CardContent>
                </Card>

                {/* AI Predictions */}
                {prediction && (
                    <>
                        <Card className="mb-8 shadow-lg bg-gradient-to-r from-purple-50 to-pink-50">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Sparkles className="w-5 h-5 text-purple-600" />
                                    AI Price Predictions
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {prediction.predictions?.map((pred, index) => (
                                        <Card key={index}>
                                            <CardContent className="p-4">
                                                <h3 className="font-semibold mb-3">{pred.millet_type.replace(/_/g, " ")}</h3>
                                                <div className="space-y-2 text-sm">
                                                    <div className="flex justify-between">
                                                        <span className="text-gray-600">Current:</span>
                                                        <span className="font-bold">₹{pred.current_price}</span>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span className="text-gray-600">30 days:</span>
                                                        <span className="font-bold text-blue-600">₹{pred.predicted_price_30days}</span>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span className="text-gray-600">60 days:</span>
                                                        <span className="font-bold text-purple-600">₹{pred.predicted_price_60days}</span>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span className="text-gray-600">90 days:</span>
                                                        <span className="font-bold text-pink-600">₹{pred.predicted_price_90days}</span>
                                                    </div>
                                                    <div className="pt-2 border-t">
                                                        <span className="text-gray-600">Trend: </span>
                                                        <span className={`font-semibold ${pred.trend === "upward" ? "text-green-600" : "text-red-600"}`}>
                                                            {pred.trend}
                                                        </span>

                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="shadow-lg">
                            <CardHeader>
                                <CardTitle>Market Analysis & Recommendations</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-6">
                                    <div>
                                        <h3 className="font-semibold mb-2">Overall Trend</h3>
                                        <p className="text-gray-700">{prediction.market_analysis?.overall_trend}</p>
                                    </div>

                                    <div>
                                        <h3 className="font-semibold mb-2">Key Factors</h3>
                                        <ul className="space-y-1">
                                            {prediction.market_analysis?.key_factors?.map((factor, i) => (
                                                <li key={i} className="text-gray-700 flex items-start gap-2">
                                                    <span className="text-amber-600">•</span>
                                                    <span>{factor}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-6">
                                        <div>
                                            <h3 className="font-semibold mb-2 text-green-700">For Farmers</h3>
                                            <ul className="space-y-1">
                                                {prediction.market_analysis?.farmer_recommendations?.map((rec, i) => (
                                                    <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                                                        <span className="text-green-600">✓</span>
                                                        <span>{rec}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        <div>
                                            <h3 className="font-semibold mb-2 text-blue-700">For Buyers</h3>
                                            <ul className="space-y-1">
                                                {prediction.market_analysis?.buyer_recommendations?.map((rec, i) => (
                                                    <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                                                        <span className="text-blue-600">✓</span>
                                                        <span>{rec}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </>
                )}
            </div>
        </div>
    );
}