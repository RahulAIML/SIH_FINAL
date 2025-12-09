import axios from 'axios';

const API_URL = import.meta.env.VITE_AI_SERVICE_URL || 'http://localhost:8000';
const API_KEY = import.meta.env.VITE_AI_SERVICE_KEY || 'sih-2024-secure-key-xyz';

const aiClient = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
        'X-API-Key': API_KEY,
    },
});

export interface ChatResponse {
    answer: string;
    sources: string[];
}

export interface TranslateResponse {
    translated_text: string;
    original_text: string;
    language: string;
}

export interface PriceResponse {
    market_price: number;
    recommended_price: number;
    currency: string;
    reasoning: string;
}

export interface MatchProfile {
    id: string;
    name: string;
    type: string;
    millet_type: string;
    quantity: number;
    location: string;
}

export interface QualityCheckResponse {
    qualityGrade: string;
    moistureEstimate: string;
    cleanliness: string;
    adulterationRisk: string;
    observedIssues: string[];
    recommendation: string;
}

export interface MarketTrendDataPoint {
    date: string;
    price_per_quintal: number;
    market_name: string;
}

export interface MarketTrendResponse {
    trends: MarketTrendDataPoint[];
}


export const aiService = {
    // Chatbot
    chat: async (query: string, context: string = ""): Promise<ChatResponse> => {
        try {
            const response = await aiClient.post<ChatResponse>('/chatbot', { query, context });
            return response.data;
        } catch (error) {
            console.error('Chatbot error:', error);
            throw error;
        }
    },

    // Translate
    translate: async (text: string, targetLang: string): Promise<string> => {
        try {
            const response = await aiClient.post<TranslateResponse>('/translate', { text, target_lang: targetLang });
            return response.data.translated_text;
        } catch (error) {
            console.error('Translation error:', error);
            throw error;
        }
    },

    // Price Prediction
    checkPrice: async (milletType: string, qualityGrade: string, location: string): Promise<PriceResponse> => {
        try {
            const response = await aiClient.post<PriceResponse>('/price-gemini', {
                millet_type: milletType,
                quality_grade: qualityGrade,
                location: location
            });
            return response.data;
        } catch (error) {
            console.error('Price check error:', error);
            throw error;
        }
    },

    // Matching
    getMatches: async (userType: string, milletType: string, quantity: number, location: string): Promise<MatchProfile[]> => {
        try {
            const response = await aiClient.post<{ matches: MatchProfile[] }>('/match', {
                user_type: userType,
                millet_type: milletType,
                quantity: quantity,
                location: location
            });
            return response.data.matches;
        } catch (error) {
            console.error('Matching error:', error);
            throw error;
        }
    },

    // Quality Check (Image)
    checkQualityImage: async (milletType: string, imageFile: File): Promise<QualityCheckResponse> => {
        try {
            const formData = new FormData();
            formData.append('milletType', milletType);
            formData.append('image', imageFile);

            const response = await aiClient.post<QualityCheckResponse>('/quality-check-image', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            return response.data;
        } catch (error) {
            console.error('Quality check error:', error);
            throw error;
        }
    },

    // Market Trends
    getMarketTrends: async (milletType: string): Promise<MarketTrendDataPoint[]> => {
        try {
            const response = await aiClient.post<MarketTrendResponse>('/market-trends', {
                millet_type: milletType
            });
            return response.data.trends;
        } catch (error) {
            console.error('Market trends error:', error);
            throw error;
        }
    },

    // Products (SQLite)
    getProducts: async (sellerId?: string): Promise<any[]> => {
        try {
            const params = sellerId ? { seller_id: sellerId } : {};
            const response = await aiClient.get<any[]>('/products', { params });
            return response.data;
        } catch (error) {
            console.error('Get products error:', error);
            throw error;
        }
    },

    createProduct: async (productData: any): Promise<any> => {
        try {
            const response = await aiClient.post<any>('/products', productData);
            return response.data;
        } catch (error) {
            console.error('Create product error:', error);
            throw error;
        }
    },

    updateProduct: async (productId: number, productData: any): Promise<any> => {
        try {
            const response = await aiClient.put<any>(`/products/${productId}`, productData);
            return response.data;
        } catch (error) {
            console.error('Update product error:', error);
            throw error;
        }
    },

    deleteProduct: async (productId: number): Promise<void> => {
        try {
            await aiClient.delete(`/products/${productId}`);
        } catch (error) {
            console.error('Delete product error:', error);
            throw error;
        }
    }

};
