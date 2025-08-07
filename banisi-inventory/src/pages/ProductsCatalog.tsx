import React, { useEffect } from 'react';
import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonCard,
  IonCardContent,
  IonButton,
  IonButtons,
  IonBackButton,
  IonSpinner,
  IonGrid,
  IonRow,
  IonCol,
} from '@ionic/react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchProducts } from '../store/slices/productsSlice';

const ProductsCatalogSimple: React.FC = () => {
  const dispatch = useAppDispatch();
  
  // Verificar si el estado existe
  const productsState = useAppSelector((state) => {
    console.log('Estado completo:', state);
    console.log('Estado products:', state.products);
    return state.products;
  });

  useEffect(() => {
    console.log('Componente montado, obteniendo productos...');
    dispatch(fetchProducts());
  }, [dispatch]);

  if (!productsState) {
    return (
      <IonPage>
        <IonHeader>
          <IonToolbar>
            <IonButtons slot="start">
              <IonBackButton defaultHref="/home" />
            </IonButtons>
            <IonTitle>Error - Estado no encontrado</IonTitle>
          </IonToolbar>
        </IonHeader>
        <IonContent className="ion-padding">
          <h2>Error de configuración</h2>
          <p>El estado de productos no está configurado correctamente.</p>
        </IonContent>
      </IonPage>
    );
  }

  const { products, isLoading, error } = productsState;

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonButtons slot="start">
            <IonBackButton defaultHref="/home" />
          </IonButtons>
          <IonTitle>Catálogo de Productos</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        <div className="ion-padding">
          <h2>Estado del Sistema</h2>
          <p><strong>Cargando:</strong> {isLoading ? 'Sí' : 'No'}</p>
          <p><strong>Error:</strong> {error || 'Ninguno'}</p>
          <p><strong>Productos encontrados:</strong> {products?.length || 0}</p>
          
          {isLoading && (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <IonSpinner name="crescent" />
              <p>Cargando productos...</p>
            </div>
          )}

          {error && (
            <IonCard color="danger">
              <IonCardContent>
                <h3>Error al cargar productos</h3>
                <p>{error}</p>
              </IonCardContent>
            </IonCard>
          )}

          {products && products.length > 0 && (
            <div>
              <h3>Productos ({products.length})</h3>
              <IonGrid>
                <IonRow>
                  {products.slice(0, 4).map((product) => (
                    <IonCol size="12" sizeMd="6" key={product.id}>
                      <IonCard>
                        <IonCardContent>
                          <h4>{product.name}</h4>
                          <p>{product.description}</p>
                          <p><strong>SKU:</strong> {product.sku}</p>
                          <p><strong>Categoría:</strong> {product.category}</p>
                          <p><strong>Marca:</strong> {product.brand}</p>
                          <p><strong>Proveedores:</strong> {product.productSuppliers?.length || 0}</p>
                        </IonCardContent>
                      </IonCard>
                    </IonCol>
                  ))}
                </IonRow>
              </IonGrid>
            </div>
          )}

          {products && products.length === 0 && !isLoading && (
            <IonCard>
              <IonCardContent>
                <h3>No hay productos</h3>
                <p>No se encontraron productos en la base de datos.</p>
              </IonCardContent>
            </IonCard>
          )}

          <IonButton 
            expand="block" 
            fill="outline"
            onClick={() => dispatch(fetchProducts())}
            style={{ marginTop: '2rem' }}
          >
            Recargar Productos
          </IonButton>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default ProductsCatalogSimple;