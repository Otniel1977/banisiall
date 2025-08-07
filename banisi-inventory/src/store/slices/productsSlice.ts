import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';

// estructura de BD
export interface Product {
  id: number;
  name: string;
  description: string;
  sku: string;
  category: string;
  imageUrl: string;
  brand: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  productSuppliers?: ProductSupplier[];
}

export interface ProductSupplier {
  productId: number;
  supplierId: number;
  supplierName?: string; 
  price: number;
  stock: number;
  lotNumber: string;
  lastUpdated: string;
  isActive: boolean;
  minimumStock: number;
}

export interface ProductsState {
  products: Product[];
  searchResults: Product[];
  selectedProduct: Product | null;
  categories: string[];
  favorites: Product[];
  cart: CartItem[];
  isLoading: boolean;
  error: string | null;
  searchQuery: string;
  filters: {
    category: string;
    minPrice: number;
    maxPrice: number;
  };
}

export interface CartItem {
  product: Product;
  supplier: ProductSupplier;
  quantity: number;
}

// Estado inicial
const initialState: ProductsState = {
  products: [],
  searchResults: [],
  selectedProduct: null,
  categories: [],
  favorites: JSON.parse(localStorage.getItem('favorites') || '[]'),
  cart: JSON.parse(localStorage.getItem('cart') || '[]'),
  isLoading: false,
  error: null,
  searchQuery: '',
  filters: {
    category: '',
    minPrice: 0,
    maxPrice: 0,
  },
};

const API_BASE_URL = 'https://localhost:7142';

// Configurar axios
axios.defaults.timeout = 10000;
axios.defaults.headers.common['Content-Type'] = 'application/json';

// Thunks para tu API real
export const fetchProducts = createAsyncThunk<
  Product[],
  void,
  { rejectValue: string }
>(
  'products/fetchProducts',
  async (_, { rejectWithValue }) => {
    try {
      console.log('🚀 Fetching products from API...');
      const response = await axios.get(`${API_BASE_URL}/api/Products`);
      console.log('📦 Full API response:', response.data);
      
      
      //extraer el array de productos
      let products = [];
      
      if (response.data && response.data.data && response.data.data.products) {
        // Estructura: { data: { products: [...] } }
        products = response.data.data.products;
      } else if (response.data && Array.isArray(response.data)) {
        // Estructura: [...]
        products = response.data;
      } else if (response.data && response.data.products) {
        // Estructura: { products: [...] }
        products = response.data.products;
      } else {
        console.warn('⚠️ Estructura de respuesta inesperada:', response.data);
        products = [];
      }
      
      console.log('✅ Products extracted:', products);
      console.log(`📊 Found ${products.length} products`);
      
      return products;
    } catch (error: any) {
      console.error('❌ Error fetching products:', error);
      return rejectWithValue(
        error.response?.data?.message || 
        error.message || 
        'Error al cargar productos'
      );
    }
  }
);

export const fetchProductById = createAsyncThunk<
  Product,
  number,
  { rejectValue: string }
>(
  'products/fetchProductById',
  async (id, { rejectWithValue }) => {
    try {
      console.log(`🔍 Fetching product ${id} from API...`);
      const response = await axios.get(`${API_BASE_URL}/api/Products/${id}`);
      console.log('📦 Product response:', response.data);
      
      let product = null;
      
      if (response.data && response.data.data) {
        product = response.data.data;
      } else if (response.data) {
        product = response.data;
      }
      
      if (!product) {
        return rejectWithValue('Producto no encontrado');
      }
      
      return product;
    } catch (error: any) {
      console.error('❌ Error fetching product:', error);
      return rejectWithValue(
        error.response?.data?.message || 
        error.message || 
        'Producto no encontrado'
      );
    }
  }
);

export const searchProducts = createAsyncThunk<
  Product[],
  string,
  { rejectValue: string }
>(
  'products/searchProducts',
  async (query, { rejectWithValue }) => {
    try {
      console.log(`🔍 Searching products: ${query}`);
      const response = await axios.get(`${API_BASE_URL}/api/Products/search`, {
        params: { q: query }
      });
      console.log('🔍 Search response:', response.data);
      
 
      let products = [];
      
      if (response.data && response.data.data && response.data.data.products) {
        products = response.data.data.products;
      } else if (response.data && Array.isArray(response.data)) {
        products = response.data;
      } else if (response.data && response.data.products) {
        products = response.data.products;
      } else {
        products = [];
      }
      
      return products;
    } catch (error: any) {
      console.error('❌ Error searching products:', error);
      return rejectWithValue(
        error.response?.data?.message || 
        error.message || 
        'Error en la búsqueda'
      );
    }
  }
);

export const fetchCategories = createAsyncThunk<
  string[],
  void,
  { rejectValue: string }
>(
  'products/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      console.log('📂 Fetching categories from API...');
      const response = await axios.get(`${API_BASE_URL}/api/Products/categories`);
      console.log('📂 Categories response:', response.data);
      
      // Manejar estructura de respuesta
      let categories = [];
      
      if (response.data && response.data.data && Array.isArray(response.data.data)) {
        categories = response.data.data;
      } else if (response.data && Array.isArray(response.data)) {
        categories = response.data;
      } else {
        categories = [];
      }
      
      return categories;
    } catch (error: any) {
      console.error('❌ Error fetching categories:', error);
      return rejectWithValue(
        error.response?.data?.message || 
        error.message || 
        'Error al cargar categorías'
      );
    }
  }
);

// Slice
const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    
    clearSearchResults: (state) => {
      state.searchResults = [];
      state.searchQuery = '';
    },
    
    addToFavorites: (state, action: PayloadAction<Product>) => {
      const exists = state.favorites.find(fav => fav.id === action.payload.id);
      if (!exists) {
        state.favorites.push(action.payload);
        localStorage.setItem('favorites', JSON.stringify(state.favorites));
      }
    },
    
    removeFromFavorites: (state, action: PayloadAction<number>) => {
      state.favorites = state.favorites.filter(fav => fav.id !== action.payload);
      localStorage.setItem('favorites', JSON.stringify(state.favorites));
    },
    
    addToCart: (state, action: PayloadAction<{ product: Product; supplier: ProductSupplier; quantity: number }>) => {
      const { product, supplier, quantity } = action.payload;
      const existingItem = state.cart.find(
        item => item.product.id === product.id && item.supplier.supplierId === supplier.supplierId
      );
      
      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        state.cart.push({ product, supplier, quantity });
      }
      
      localStorage.setItem('cart', JSON.stringify(state.cart));
    },
    
    removeFromCart: (state, action: PayloadAction<{ productId: number; supplierId: number }>) => {
      const { productId, supplierId } = action.payload;
      state.cart = state.cart.filter(
        item => !(item.product.id === productId && item.supplier.supplierId === supplierId)
      );
      localStorage.setItem('cart', JSON.stringify(state.cart));
    },
    
    updateCartQuantity: (state, action: PayloadAction<{ productId: number; supplierId: number; quantity: number }>) => {
      const { productId, supplierId, quantity } = action.payload;
      const item = state.cart.find(
        item => item.product.id === productId && item.supplier.supplierId === supplierId
      );
      
      if (item) {
        item.quantity = quantity;
        localStorage.setItem('cart', JSON.stringify(state.cart));
      }
    },
    
    clearCart: (state) => {
      state.cart = [];
      localStorage.removeItem('cart');
    },
    
    setFilters: (state, action: PayloadAction<Partial<ProductsState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    
    clearError: (state) => {
      state.error = null;
    },
  },
  
  extraReducers: (builder) => {
    builder
      // Fetch products
      .addCase(fetchProducts.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.products = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Error al cargar productos';
      })
      
      // Search products
      .addCase(searchProducts.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(searchProducts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.searchResults = action.payload;
      })
      .addCase(searchProducts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Error en la búsqueda';
      })
      
      // Fetch product by ID
      .addCase(fetchProductById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.selectedProduct = action.payload;
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Error al cargar producto';
      })
      
      // Fetch categories
      .addCase(fetchCategories.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.isLoading = false;
        state.categories = action.payload;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Error al cargar categorías';
      });
  },
});

export const {
  setSearchQuery,
  clearSearchResults,
  addToFavorites,
  removeFromFavorites,
  addToCart,
  removeFromCart,
  updateCartQuantity,
  clearCart,
  setFilters,
  clearError,
} = productsSlice.actions;

export default productsSlice.reducer;